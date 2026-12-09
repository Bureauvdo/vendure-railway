import { bootstrap, JobQueueService } from '@vendure/core';
import { config } from './vendure-config';

// De server verwerkt zelf ook de job queue: één Railway-service, minder geheugen.
// ponytail: aparte worker-service (bootstrapWorker) als jobs de API merkbaar vertragen.
bootstrap(config)
    .then(app => app.get(JobQueueService).start())
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
