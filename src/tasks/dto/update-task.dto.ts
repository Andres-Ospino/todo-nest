import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTaskDto {
    @ApiPropertyOptional({
        description: 'Update completion status of the task',
        example: true,
    })
    @IsBoolean()
    @IsOptional()
    completed?: boolean;
}
