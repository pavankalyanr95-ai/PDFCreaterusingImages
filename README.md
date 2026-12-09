# KAI — Images to PDF

KAI is a lightweight, mobile-friendly web app that turns selected images into a PDF. Select photos from your phone’s gallery or choose image files on desktop. Selected images are processed in your browser and are never uploaded.

## Run

Open `index.html` in a modern browser. No installation, build step, or server is required. On mobile, tap **Choose images** to open the device’s photo picker.

Each selected image becomes one A4 portrait page in the downloaded `kai-images.pdf`. Images are fitted to A4 proportions with white padding as needed, so no photo content is cut off to force the page shape. **Auto-crop paper edges** is on by default and attempts to trim the background around light-colored paper; turn it off to keep the full photo. Images that cannot be confidently detected are included without cropping.
