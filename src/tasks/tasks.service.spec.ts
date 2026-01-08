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
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn(),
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

            mockTaskModel.find.mockReturnThis();
            mockTaskModel.sort.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(tasks);

            const result = await service.findAll({});

            expect(result).toEqual(tasks);
            expect(mockTaskModel.find).toHaveBeenCalledWith({});
            expect(mockTaskModel.sort).toHaveBeenCalledWith({ createdAt: -1 });
        });

        it('should filter tasks by completed status', async () => {
            const completedTasks = [{ ...mockTask, completed: true }];

            mockTaskModel.find.mockReturnThis();
            mockTaskModel.sort.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(completedTasks);

            const result = await service.findAll({ completed: true });

            expect(result).toEqual(completedTasks);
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
            mockTaskModel.findByIdAndDelete.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(mockTask);

            await service.remove('507f1f77bcf86cd799439011');

            expect(mockTaskModel.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });

        it('should throw NotFoundException when deleting non-existent task', async () => {
            mockTaskModel.findByIdAndDelete.mockReturnThis();
            mockTaskModel.exec.mockResolvedValue(null);

            await expect(
                service.remove('507f1f77bcf86cd799439011'),
            ).rejects.toThrow(NotFoundException);
        });
    });
});
