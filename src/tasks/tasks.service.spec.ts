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

    const mockTaskModel = {
        new: jest.fn().mockResolvedValue(mockTask),
        constructor: jest.fn().mockResolvedValue(mockTask),
        find: jest.fn(),
        findById: jest.fn(),
        findByIdAndUpdate: jest.fn(),
        findByIdAndDelete: jest.fn(),
        create: jest.fn(),
        exec: jest.fn(),
    };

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

            jest.spyOn(model, 'create').mockResolvedValueOnce(mockTask as any);

            const result = await service.create(createTaskDto);

            expect(result).toEqual(mockTask);
            expect(model.create).toHaveBeenCalledWith(createTaskDto);
        });
    });

    describe('findAll', () => {
        it('should return all tasks', async () => {
            const tasks = [mockTask];
            jest.spyOn(model, 'find').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(tasks),
            } as any);

            const result = await service.findAll({});

            expect(result).toEqual(tasks);
            expect(model.find).toHaveBeenCalledWith({});
        });

        it('should filter tasks by completed status', async () => {
            const completedTasks = [{ ...mockTask, completed: true }];
            jest.spyOn(model, 'find').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(completedTasks),
            } as any);

            const result = await service.findAll({ completed: true });

            expect(result).toEqual(completedTasks);
            expect(model.find).toHaveBeenCalledWith({ completed: true });
        });
    });

    describe('findOne', () => {
        it('should return a task by id', async () => {
            jest.spyOn(model, 'findById').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(mockTask),
            } as any);

            const result = await service.findOne('507f1f77bcf86cd799439011');

            expect(result).toEqual(mockTask);
            expect(model.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });

        it('should throw NotFoundException when task not found', async () => {
            jest.spyOn(model, 'findById').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(null),
            } as any);

            await expect(
                service.findOne('507f1f77bcf86cd799439011'),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('update', () => {
        it('should update a task', async () => {
            const updateTaskDto: UpdateTaskDto = { completed: true };
            const updatedTask = { ...mockTask, completed: true };

            jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(updatedTask),
            } as any);

            const result = await service.update('507f1f77bcf86cd799439011', updateTaskDto);

            expect(result).toEqual(updatedTask);
            expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
                '507f1f77bcf86cd799439011',
                updateTaskDto,
                { new: true },
            );
        });

        it('should throw NotFoundException when updating non-existent task', async () => {
            const updateTaskDto: UpdateTaskDto = { completed: true };

            jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(null),
            } as any);

            await expect(
                service.update('507f1f77bcf86cd799439011', updateTaskDto),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('remove', () => {
        it('should delete a task', async () => {
            jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(mockTask),
            } as any);

            await service.remove('507f1f77bcf86cd799439011');

            expect(model.findByIdAndDelete).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });

        it('should throw NotFoundException when deleting non-existent task', async () => {
            jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
                exec: jest.fn().mockResolvedValueOnce(null),
            } as any);

            await expect(
                service.remove('507f1f77bcf86cd799439011'),
            ).rejects.toThrow(NotFoundException);
        });
    });
});
