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
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiQuery,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { Task } from './schemas/task.schema';

@ApiTags('tasks')
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new task' })
    @ApiResponse({
        status: 201,
        description: 'The task has been successfully created.',
        type: Task,
    })
    @ApiResponse({ status: 400, description: 'Bad Request - Invalid input data.' })
    create(@Body() createTaskDto: CreateTaskDto): Promise<Task> {
        return this.tasksService.create(createTaskDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all tasks with optional filtering' })
    @ApiQuery({
        name: 'completed',
        required: false,
        type: Boolean,
        description: 'Filter by completion status',
    })
    @ApiResponse({
        status: 200,
        description: 'List of tasks',
        type: [Task],
    })
    findAll(@Query() filterDto: FilterTaskDto): Promise<Task[]> {
        return this.tasksService.findAll(filterDto);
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
    update(
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
    ): Promise<Task> {
        return this.tasksService.update(id, updateTaskDto);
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
    remove(@Param('id') id: string): Promise<void> {
        return this.tasksService.remove(id);
    }
}
