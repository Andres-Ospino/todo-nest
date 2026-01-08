import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TasksService } from './tasks.service';
import { Task } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { NotFoundException } from '@nestjs/common';

describe('TasksService', () => {
    let service: TasksService;
    let model: Model<Task>;

    const mockTask = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Task',
        description: 'Test Description',
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockTaskModel = jest.fn().mockImplementation((dto) => ({
        ...dto,
        save: jest.fn().mockResolvedValue(mockTask),
    }));

    Object.assign(mockTaskModel, {
        find: jest.fn().mockReturnThis(),
        findById: jest.fn().mockReturnThis(),
        findByIdAndUpdate: jest.fn().mockReturnThis(),
        findByIdAndDelete: jest.fn().mockReturnThis(),
        deleteOne: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        exec: jest.fn(),
        countDocuments: jest.fn().mockReturnThis(),
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TasksService,
                {
                    provide: getModelToken(Task.name),
                    useValue: mockTaskModel,
                },
            ],
        }).compile();

        service = module.get<TasksService>(TasksService);
        model = module.get<Model<Task>>(getModelToken(Task.name));

        // Reset all mocks
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create a new task', async () => {
            const createTaskDto: CreateTaskDto = {
                title: 'Test Task',
                description: 'Test Description',
            };

            const result = await service.create(createTaskDto);

            expect(result).toEqual(mockTask);
            expect(mockTaskModel).toHaveBeenCalledWith(createTaskDto);
        });
    });

    describe('findAll', () => {
        it('should return all tasks', async () => {
            const tasks = [mockTask];
            const total = 1;

            mockTaskModel.find.mockReturnThis();
            mockTaskModel.sort.mockReturnThis();
            mockTaskModel.skip.mockReturnThis();
            mockTaskModel.limit.mockReturnThis();
            mockTaskModel.countDocuments.mockReturnThis();

            // Mock exec for both find and countDocuments
            // Since they are called in parallel via Promise.all, we need careful mocking if they rely on the same exec mock.
            // However, typical jest mockResolvedValueOnce handles sequential calls.
            // But here they might be called "simultaneously".
            // Let's modify the service to mock exec differently or assume order.
            // Actually, `countDocuments(filter).exec()` and `find(filter)...exec()`.
            // We can assume exec will be called twice.

            mockTaskModel.exec
                .mockResolvedValueOnce(tasks) // For find
                .mockResolvedValueOnce(total); // For countDocuments

            const result = await service.findAll({});

            expect(result).toEqual({
                data: tasks,
                total,
                page: 1,
                limit: 10
            });
            expect(mockTaskModel.find).toHaveBeenCalledWith({});
        });

        it('should filter tasks by completed status', async () => {
            const completedTasks = [{ ...mockTask, completed: true }];
            const total = 1;

            mockTaskModel.find.mockReturnThis();
            mockTaskModel.sort.mockReturnThis();
            mockTaskModel.skip.mockReturnThis();
            mockTaskModel.limit.mockReturnThis();
            mockTaskModel.countDocuments.mockReturnThis();

            mockTaskModel.exec
                .mockResolvedValueOnce(completedTasks)
                .mockResolvedValueOnce(total);

            const result = await service.findAll({ completed: true });

            expect(result).toEqual({
                data: completedTasks,
                total,
                page: 1,
                limit: 10
            });
            expect(mockTaskModel.find).toHaveBeenCalledWith({ completed: true });
        });
    });

    describe('findOne', () => {
        it('should return a task by id', async () => {
            mockTaskModel.findById.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(mockTask);

            const result = await service.findOne('507f1f77bcf86cd799439011');

            expect(result).toEqual(mockTask);
            expect(mockTaskModel.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });

        it('should throw NotFoundException when task not found', async () => {
            mockTaskModel.findById.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(null);

            await expect(
                service.findOne('507f1f77bcf86cd799439011'),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('should update a task', async () => {
            const updateTaskDto: UpdateTaskDto = { completed: true };
            const updatedTask = { ...mockTask, completed: true };

            mockTaskModel.findByIdAndUpdate.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(updatedTask);

            const result = await service.update('507f1f77bcf86cd799439011', updateTaskDto);

            expect(result).toEqual(updatedTask);
            expect(mockTaskModel.findByIdAndUpdate).toHaveBeenCalledWith(
                '507f1f77bcf86cd799439011',
                updateTaskDto,
                { new: true },
            );
        });

        it('should throw NotFoundException when updating non-existent task', async () => {
            const updateTaskDto: UpdateTaskDto = { completed: true };

            mockTaskModel.findByIdAndUpdate.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(null);

            await expect(
                service.update('507f1f77bcf86cd799439011', updateTaskDto),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('remove', () => {
        it('should delete a task', async () => {
            mockTaskModel.deleteOne.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue({ deletedCount: 1 });

            await service.remove('507f1f77bcf86cd799439011');

            expect(mockTaskModel.deleteOne).toHaveBeenCalledWith({ _id: '507f1f77bcf86cd799439011' });
        });

        it('should throw NotFoundException when deleting non-existent task', async () => {
            mockTaskModel.deleteOne.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue({ deletedCount: 0 });

            await expect(
                service.remove('507f1f77bcf86cd799439011'),
            ).rejects.toThrow(NotFoundException);
        });
    });
});
