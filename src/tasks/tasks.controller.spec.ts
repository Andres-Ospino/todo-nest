import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

describe('TasksController', () => {
    let controller: TasksController;
    let service: TasksService;

    const mockTask = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Task',
        description: 'Test Description',
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockTasksService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [TasksController],
            providers: [
                {
                    provide: TasksService,
                    useValue: mockTasksService,
                },
            ],
        }).compile();

        controller = module.get<TasksController>(TasksController);
        service = module.get<TasksService>(TasksService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        it('should create a new task', async () => {
            const createTaskDto: CreateTaskDto = {
                title: 'Test Task',
                description: 'Test Description',
            };

            mockTasksService.create.mockResolvedValue(mockTask);

            const result = await controller.create(createTaskDto);

            expect(result).toEqual(mockTask);
            expect(service.create).toHaveBeenCalledWith(createTaskDto);
        });
    });

    describe('findAll', () => {
        it('should return an array of tasks', async () => {
            const tasks = [mockTask];
            mockTasksService.findAll.mockResolvedValue(tasks);

            const result = await controller.findAll({});

            expect(result).toEqual(tasks);
            expect(service.findAll).toHaveBeenCalledWith({});
        });

        it('should return filtered tasks', async () => {
            const filterDto = { completed: true };
            const completedTasks = [{ ...mockTask, completed: true }];
            mockTasksService.findAll.mockResolvedValue(completedTasks);

            const result = await controller.findAll(filterDto);

            expect(result).toEqual(completedTasks);
            expect(service.findAll).toHaveBeenCalledWith(filterDto);
        });
    });

    describe('findOne', () => {
        it('should return a single task', async () => {
            mockTasksService.findOne.mockResolvedValue(mockTask);

            const result = await controller.findOne('507f1f77bcf86cd799439011');

            expect(result).toEqual(mockTask);
            expect(service.findOne).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });
    });

    describe('update', () => {
        it('should update a task', async () => {
            const updateTaskDto: UpdateTaskDto = { completed: true };
            const updatedTask = { ...mockTask, completed: true };
            mockTasksService.update.mockResolvedValue(updatedTask);

            const result = await controller.update('507f1f77bcf86cd799439011', updateTaskDto);

            expect(result).toEqual(updatedTask);
            expect(service.update).toHaveBeenCalledWith('507f1f77bcf86cd799439011', updateTaskDto);
        });
    });

    describe('remove', () => {
        it('should delete a task', async () => {
            mockTasksService.remove.mockResolvedValue(undefined);

            await controller.remove('507f1f77bcf86cd799439011');

            expect(service.remove).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
        });
    });
});
