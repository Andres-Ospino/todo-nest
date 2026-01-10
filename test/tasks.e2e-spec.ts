import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Tasks API (e2e)', () => {
    let app: INestApplication;
    let createdTaskId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();

        // Apply same global pipes as in main.ts
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        );

        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('POST /tasks', () => {
        it('should create a new task with complete data', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .send({
                    title: 'E2E Test Task',
                    description: 'This is an E2E test',
                })
                .expect(201)
                .expect((res) => {
                    expect(res.body).toHaveProperty('message');
                    expect(res.body).toHaveProperty('data');
                    expect(res.body.data).toHaveProperty('_id');
                    expect(res.body.data.title).toBe('E2E Test Task');
                    expect(res.body.data.description).toBe('This is an E2E test');
                    expect(res.body.data.completed).toBe(false);
                    createdTaskId = res.body.data._id;
                });
        });

        it('should create a task without description', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .send({ title: 'Task without description' })
                .expect(201)
                .expect((res) => {
                    expect(res.body.data.title).toBe('Task without description');
                    expect(res.body.data.description).toBeUndefined();
                });
        });

        it('should reject invalid data (missing title)', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .send({ description: 'No title provided' })
                .expect(400);
        });

        it('should reject invalid data (title too long)', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .send({ title: 'a'.repeat(201) })
                .expect(400);
        });
    });

    describe('GET /tasks', () => {
        it('should return paginated tasks', () => {
            return request(app.getHttpServer())
                .get('/tasks')
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('message');
                    expect(res.body).toHaveProperty('data');
                    expect(res.body).toHaveProperty('total');
                    expect(res.body).toHaveProperty('page');
                    expect(res.body).toHaveProperty('limit');
                    expect(Array.isArray(res.body.data)).toBe(true);
                });
        });

        it('should filter tasks by completion status', () => {
            return request(app.getHttpServer())
                .get('/tasks?completed=false')
                .expect(200)
                .expect((res) => {
                    expect(res.body.data.every((task: any) => task.completed === false)).toBe(true);
                });
        });

        it('should support pagination', () => {
            return request(app.getHttpServer())
                .get('/tasks?page=1&limit=5')
                .expect(200)
                .expect((res) => {
                    expect(res.body.page).toBe(1);
                    expect(res.body.limit).toBe(5);
                });
        });
    });

    describe('GET /tasks/:id', () => {
        it('should return a single task', () => {
            return request(app.getHttpServer())
                .get(`/tasks/${createdTaskId}`)
                .expect(200)
                .expect((res) => {
                    expect(res.body._id).toBe(createdTaskId);
                    expect(res.body.title).toBe('E2E Test Task');
                });
        });

        it('should return 404 for non-existent task', () => {
            return request(app.getHttpServer())
                .get('/tasks/507f1f77bcf86cd799439011')
                .expect(404);
        });

        it('should return 400 for invalid ObjectId', () => {
            return request(app.getHttpServer())
                .get('/tasks/invalid-id')
                .expect(404);
        });
    });

    describe('PATCH /tasks/:id', () => {
        it('should update task completion status', () => {
            return request(app.getHttpServer())
                .patch(`/tasks/${createdTaskId}`)
                .send({ completed: true })
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('message');
                    expect(res.body.data.completed).toBe(true);
                });
        });

        it('should update task title', () => {
            return request(app.getHttpServer())
                .patch(`/tasks/${createdTaskId}`)
                .send({ title: 'Updated E2E Title' })
                .expect(200)
                .expect((res) => {
                    expect(res.body.data.title).toBe('Updated E2E Title');
                });
        });

        it('should return 404 for non-existent task', () => {
            return request(app.getHttpServer())
                .patch('/tasks/507f1f77bcf86cd799439011')
                .send({ completed: true })
                .expect(404);
        });
    });

    describe('DELETE /tasks/:id', () => {
        it('should delete a task', () => {
            return request(app.getHttpServer())
                .delete(`/tasks/${createdTaskId}`)
                .expect(200)
                .expect((res) => {
                    expect(res.body).toHaveProperty('message');
                });
        });

        it('should return 404 when deleting already deleted task', () => {
            return request(app.getHttpServer())
                .delete(`/tasks/${createdTaskId}`)
                .expect(404);
        });
    });

    describe('i18n Support', () => {
        it('should return Spanish messages by default', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .send({ title: 'Test i18n' })
                .expect(201)
                .expect((res) => {
                    expect(res.body.message).toBe('Tarea creada exitosamente');
                });
        });

        it('should return English messages with Accept-Language header', () => {
            return request(app.getHttpServer())
                .post('/tasks')
                .set('Accept-Language', 'en')
                .send({ title: 'Test i18n EN' })
                .expect(201)
                .expect((res) => {
                    expect(res.body.message).toBe('Task created successfully');
                });
        });

        it('should return  Spanish error messages', () => {
            return request(app.getHttpServer())
                .get('/tasks/507f1f77bcf86cd799439011')
                .expect(404)
                .expect((res) => {
                    expect(res.body.message).toContain('Tarea no encontrada');
                });
        });

        it('should return English error messages with header', () => {
            return request(app.getHttpServer())
                .get('/tasks/507f1f77bcf86cd799439011')
                .set('Accept-Language', 'en')
                .expect(404)
                .expect((res) => {
                    expect(res.body.message).toContain('Task not found');
                });
        });
    });
});
