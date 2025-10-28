// multerComplaint.js
const storageComplaint = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, '../uploads/complaints'));
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
  const uploadComplaint = multer({ storage: storageComplaint, fileFilter, limits: { fileSize: 5 * 1024 * 1024 }});
  export default uploadComplaint;
  