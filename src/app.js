import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import { appLimiter } from './middleware/rateLimit.js';
import { notFound, errorHandler } from './middleware/errors.js';

export function createApp() {
    const app = express();

    app.disable('x-powered-by');
    app.use(helmet());
    app.use(cors());
    app.use('/api', appLimiter);
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: false, limit: '1mb' }));

    app.get('/', (req, res) => {
        return res.status(200).json({
            success: true,
            message: 'Coldroom backend API is running',
        });
    });
    app.get('/api/health', (req, res) => {
        return res.status(200).json({
            success: true,
            data: { status: 'ok' },
        });
    });
    app.use('/api', routes);
    app.use(notFound);
    app.use(errorHandler);

    return app;
}