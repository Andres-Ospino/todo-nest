import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    HttpCode,
    HttpStatus,
    UseGuards,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiQuery,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { Task } from './schemas/task.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
    constructor(
        private readonly tasksService: TasksService,
        private readonly i18n: I18nService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Create a new task' })
    @ApiResponse({
        status: 201,
        description: 'The task has been successfully created.',
        type: Task,
    })
    @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data.' })
    async create(@Body() createTaskDto: CreateTaskDto): Promise<{ message: string; data: Task }> {
        const task = await this.tasksService.create(createTaskDto);
        return {
            message: await this.i18n.translate('tasks.created'),
            data: task,
        };
    }

    @Get()
    @ApiOperation({ summary: 'Get all tasks with optional filtering and pagination' })
    @ApiQuery({
        name: 'completed',
        required: false,
        type: Boolean,
        description: 'Filter by completion status',
    })
    @ApiQuery({
        name: 'page',
        required: false,
        type: Number,
        description: 'Page number (default 1)',
    })
    @ApiQuery({
        name: 'limit',
        required: false,
        type: Number,
        description: 'Items per page (default 10)',
    })
    @ApiResponse({
        status: 200,
        description: 'Paginated list of tasks',
        schema: {
            properties: {
                data: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
                total: { type: 'number' },
                page: { type: 'number' },
                limit: { type: 'number' },
            },
        },
    })
    async findAll(@Query() filterDto: FilterTaskDto): Promise<{ message: string; data: Task[]; total: number; page: number; limit: number }> {
        const result = await this.tasksService.findAll(filterDto);
        return {
            message: await this.i18n.translate('tasks.fetchedAll'),
            ...result,
        };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a specific task by ID' })
    @ApiParam({ name: 'id', description: 'Task ID' })
    @ApiResponse({
        status: 200,
        description: 'The task',
        type: Task,
    })
    @ApiResponse({ status: 404, description: 'Task not found' })
    findOne(@Param('id') id: string): Promise<Task> {
        return this.tasksService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a task (toggle completion status)' })
    @ApiParam({ name: 'id', description: 'Task ID' })
    @ApiResponse({
        status: 200,
        description: 'The task has been successfully updated.',
        type: Task,
    })
    @ApiResponse({ status: 404, description: 'Task not found' })
    async update(
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
    ): Promise<{ message: string; data: Task }> {
        const task = await this.tasksService.update(id, updateTaskDto);
        return {
            message: await this.i18n.translate('tasks.updated'),
            data: task,
        };
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete a task' })
    @ApiParam({ name: 'id', description: 'Task ID' })
    @ApiResponse({
        status: 204,
        description: 'The task has been successfully deleted.',
    })
    @ApiResponse({ status: 404, description: 'Task not found' })
    async remove(@Param('id') id: string): Promise<{ message: string }> {
        await this.tasksService.remove(id);
        return {
            message: await this.i18n.translate('tasks.deleted'),
        };
    }
}
