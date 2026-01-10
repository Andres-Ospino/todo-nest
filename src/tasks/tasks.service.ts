import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { I18nService } from 'nestjs-i18n';
import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';

@Injectable()
export class TasksService {
    constructor(
        @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
        private readonly i18n: I18nService,
    ) { }

    /**
     * Create a new task
     */
    async create(createTaskDto: CreateTaskDto): Promise<Task> {
        const createdTask = new this.taskModel(createTaskDto);
        return createdTask.save();
    }

    /**
     * Find all tasks with optional filtering and pagination
     */
    async findAll(filterDto: FilterTaskDto): Promise<{ data: Task[]; total: number; page: number; limit: number }> {
        const { completed, page = 1, limit = 10 } = filterDto;
        const filter: any = {};

        if (completed !== undefined) {
            filter.completed = completed;
        }

        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            this.taskModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.taskModel.countDocuments(filter).exec(),
        ]);

        return {
            data,
            total,
            page,
            limit,
        };
    }

    /**
     * Find a single task by ID
     */
    async findOne(id: string): Promise<Task> {
        const task = await this.taskModel.findById(id).exec();

        if (!task) {
            throw new NotFoundException(await this.i18n.translate('tasks.notFound'));
        }

        return task;
    }

    /**
     * Update a task
     */
    async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
        const updatedTask = await this.taskModel
            .findByIdAndUpdate(id, updateTaskDto, { new: true })
            .exec();

        if (!updatedTask) {
            throw new NotFoundException(await this.i18n.translate('tasks.notFound'));
        }

        return updatedTask;
    }

    /**
     * Delete a task
     */
    async remove(id: string): Promise<void> {
        // Use findByIdAndDelete which is safer and standard for ID operations
        const result = await this.taskModel.findByIdAndDelete(id).exec();

        if (!result) {
            throw new NotFoundException(await this.i18n.translate('tasks.notFound'));
        }
    }
}
