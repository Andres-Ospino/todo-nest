import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';

@Injectable()
export class TasksService {
    constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) { }

    /**
     * Create a new task
     */
    async create(createTaskDto: CreateTaskDto): Promise<Task> {
        const createdTask = new this.taskModel(createTaskDto);
        return createdTask.save();
    }

    /**
     * Find all tasks with optional filtering
     */
    async findAll(filterDto: FilterTaskDto): Promise<Task[]> {
        const filter: any = {};

        if (filterDto.completed !== undefined) {
            filter.completed = filterDto.completed;
        }

        return this.taskModel.find(filter).sort({ createdAt: -1 }).exec();
    }

    /**
     * Find a single task by ID
     */
    async findOne(id: string): Promise<Task> {
        const task = await this.taskModel.findById(id).exec();

        if (!task) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }

        return task;
    }

    /**
     * Update a task's completion status
     */
    async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
        const updatedTask = await this.taskModel
            .findByIdAndUpdate(id, updateTaskDto, { new: true })
            .exec();

        if (!updatedTask) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }

        return updatedTask;
    }

    /**
     * Delete a task
     */
    async remove(id: string): Promise<void> {
        const result = await this.taskModel.findByIdAndDelete(id).exec();

        if (!result) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }
    }
}
