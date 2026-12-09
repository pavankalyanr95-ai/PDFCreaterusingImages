import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.FilterOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Stream;

public class Main {
    private static final Set<String> IMAGE_EXTENSIONS =
            Set.of("jpg", "jpeg", "png", "gif", "bmp", "tif", "tiff");

    public static void main(String[] args) {
        Path inputDirectory = Path.of(System.getProperty("user.home"), "Downloads", "ESRD");
        Path outputFile = inputDirectory.resolve("Pictures.pdf");

        try {
            convertImages(inputDirectory, outputFile);
            System.out.println("Created PDF: " + outputFile);
        } catch (IOException exception) {
            System.err.println("Could not create PDF: " + exception.getMessage());
            System.exit(1);
        }
    }

    private static void convertImages(Path inputDirectory, Path outputFile) throws IOException {
        if (!Files.isDirectory(inputDirectory)) {
            throw new IOException("Folder not found: " + inputDirectory);
        }

        List<Path> images;
        try (Stream<Path> files = Files.list(inputDirectory)) {
            images = files
                    .filter(Files::isRegularFile)
                    .filter(Main::hasSupportedImageExtension)
                    .sorted(Comparator.comparing(path ->
                            path.getFileName().toString().toLowerCase(Locale.ROOT)))
                    .toList();
        }
        if (images.isEmpty()) {
            throw new IOException("No supported images found in " + inputDirectory);
        }

        Path temporaryFile = Files.createTempFile(inputDirectory, "Pictures-", ".pdf.tmp");
        try {
            writePdf(images, temporaryFile);
            try {
                Files.move(temporaryFile, outputFile, StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE);
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(temporaryFile, outputFile, StandardCopyOption.REPLACE_EXISTING);
            }
        } finally {
            Files.deleteIfExists(temporaryFile);
        }
    }

    private static boolean hasSupportedImageExtension(Path path) {
        String fileName = path.getFileName().toString();
        int dot = fileName.lastIndexOf('.');
        return dot >= 0
                && IMAGE_EXTENSIONS.contains(fileName.substring(dot + 1).toLowerCase(Locale.ROOT));
    }

    private static void writePdf(List<Path> images, Path outputFile) throws IOException {
        int objectCount = 2 + images.size() * 3;
        long[] offsets = new long[objectCount + 1];

        try (CountingOutputStream output =
                     new CountingOutputStream(new BufferedOutputStream(Files.newOutputStream(outputFile)))) {
            write(output, "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");

            writeObject(output, offsets, 1, bytes("<< /Type /Catalog /Pages 2 0 R >>"));

            StringBuilder pageReferences = new StringBuilder("[");
            for (int i = 0; i < images.size(); i++) {
                pageReferences.append(3 + i * 3).append(" 0 R ");
            }
            pageReferences.append(']');
            writeObject(output, offsets, 2, bytes("<< /Type /Pages /Kids "
                    + pageReferences + " /Count " + images.size() + " >>"));

            for (int i = 0; i < images.size(); i++) {
                BufferedImage source = ImageIO.read(images.get(i).toFile());
                if (source == null) {
                    throw new IOException("Unable to read image: " + images.get(i).getFileName());
                }

                byte[] jpeg = toJpeg(source);
                int pageId = 3 + i * 3;
                int contentId = pageId + 1;
                int imageId = pageId + 2;
                String pageContent = "q\n" + source.getWidth() + " 0 0 "
                        + source.getHeight() + " 0 0 cm\n/Im0 Do\nQ\n";

                writeObject(output, offsets, pageId, bytes(
                        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "
                                + source.getWidth() + " " + source.getHeight()
                                + "] /Resources << /XObject << /Im0 " + imageId
                                + " 0 R >> >> /Contents " + contentId + " 0 R >>"));
                writeStreamObject(output, offsets, contentId,
                        "<< /Length " + bytes(pageContent).length + " >>", bytes(pageContent));
                writeStreamObject(output, offsets, imageId,
                        "<< /Type /XObject /Subtype /Image /Width " + source.getWidth()
                                + " /Height " + source.getHeight()
                                + " /ColorSpace /DeviceRGB /BitsPerComponent 8"
                                + " /Filter /DCTDecode /Length " + jpeg.length + " >>",
                        jpeg);
            }

            long xrefOffset = output.getCount();
            write(output, "xref\n0 " + (objectCount + 1) + "\n");
            write(output, "0000000000 65535 f \n");
            for (int i = 1; i <= objectCount; i++) {
                if (offsets[i] > 9_999_999_999L) {
                    throw new IOException("PDF is too large to write a valid cross-reference table.");
                }
                write(output, String.format(Locale.ROOT, "%010d 00000 n \n", offsets[i]));
            }
            write(output, "trailer\n<< /Size " + (objectCount + 1)
                    + " /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n");
        }
    }

    private static byte[] toJpeg(BufferedImage source) throws IOException {
        BufferedImage rgb = new BufferedImage(source.getWidth(), source.getHeight(),
                BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = rgb.createGraphics();
        try {
            graphics.setColor(Color.WHITE);
            graphics.fillRect(0, 0, rgb.getWidth(), rgb.getHeight());
            graphics.drawImage(source, 0, 0, null);
        } finally {
            graphics.dispose();
        }

        ByteArrayOutputStream output = new ByteArrayOutputStream();
        if (!ImageIO.write(rgb, "jpg", output)) {
            throw new IOException("No JPEG encoder is available.");
        }
        return output.toByteArray();
    }

    private static void writeObject(CountingOutputStream output, long[] offsets, int objectId,
                                    byte[] body) throws IOException {
        offsets[objectId] = output.getCount();
        write(output, objectId + " 0 obj\n");
        output.write(body);
        write(output, "\nendobj\n");
    }

    private static void writeStreamObject(CountingOutputStream output, long[] offsets, int objectId,
                                          String dictionary, byte[] stream) throws IOException {
        offsets[objectId] = output.getCount();
        write(output, objectId + " 0 obj\n" + dictionary + "\nstream\n");
        output.write(stream);
        write(output, "\nendstream\nendobj\n");
    }

    private static byte[] bytes(String value) {
        return value.getBytes(StandardCharsets.ISO_8859_1);
    }

    private static void write(CountingOutputStream output, String value) throws IOException {
        output.write(bytes(value));
    }

    private static final class CountingOutputStream extends FilterOutputStream {
        private long count;

        private CountingOutputStream(OutputStream output) {
            super(output);
        }

        @Override
        public void write(int value) throws IOException {
            out.write(value);
            count++;
        }

        @Override
        public void write(byte[] bytes, int offset, int length) throws IOException {
            out.write(bytes, offset, length);
            count += length;
        }

        private long getCount() {
            return count;
        }
    }
}
