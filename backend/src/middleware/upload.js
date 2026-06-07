const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = process.env.UPLOAD_DIR || './uploads';
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedAudio = ['.mp3', '.wav', '.flac', '.ogg', '.aac', '.m4a'];
  const allowedImages = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (file.fieldname === 'audio' && allowedAudio.includes(ext)) {
    cb(null, true);
  } else if (file.fieldname === 'cover' && allowedImages.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Formato de arquivo não suportado: ${ext}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800,
  },
});

module.exports = upload;
