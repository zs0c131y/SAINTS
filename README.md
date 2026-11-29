
## Images from the sheet

An image cell in the Google Sheet can hold a full link (Cloudinary or anywhere else), a path starting with `/`, or just a **file name** that lives in this repo. A bare name such as `jane.jpg` is read from `assets/images/<folder>/`, where the folder depends on the column: `speakers` (speaker_image), `committee` (member_image), `welcome` (welcome_message_image), `places` (ptv_image), `gallery` (image_url), `registration` (reg_step_screenshot), `logos` (site images such as light_logo). `subfolder/name.jpg` is read from `assets/images/subfolder/`. Values containing `..` or other schemes are ignored. See `imageSrc()` in `assets/js/backend.js`.
