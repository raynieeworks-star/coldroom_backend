// Configures in-memory image uploads with file type, size, and count limits.

import multer from 'multer';

const allowedTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
]);

export const photoupload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10,
        fields: 20,
        parts: 30,
    },
    fileFilter(req, file, cb) {
        if (allowedTypes.has(file.mimetype)) {
            return cb(null, true);
        }

        const error = new Error(
            'Invalid file type. Only JPEG, PNG, GIF, and WEBP images are allowed.',
        );
        error.status = 400;
        error.code = 'INVALID_FILE_TYPE';
        return cb(error);
    },
});