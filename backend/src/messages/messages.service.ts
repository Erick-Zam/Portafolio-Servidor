import { Injectable } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Message, MessageDocument } from './entities/message.entity';
import { Model } from 'mongoose';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    private activityLogsService: ActivityLogsService
  ) { }

  async create(createMessageDto: CreateMessageDto) {
    const created = await this.messageModel.create(createMessageDto);
    await this.activityLogsService.log('MESSAGE_RECEIVED', `Nuevo mensaje de ${created.name}`, 'System');
    return created;
  }

  findAll() {
    return this.messageModel.find().sort({ createdAt: -1 }).exec();
  }

  async read(id: string) {
    const msg = await this.messageModel.findByIdAndUpdate(id, { read: true }, { new: true }).exec();
    if (msg) {
      await this.activityLogsService.log('MESSAGE_READ', `Mensaje de ${msg.email} marcado como leído`, 'Admin');
    }
    return msg;
  }

  async remove(id: string) {
    const deleted = await this.messageModel.findByIdAndDelete(id).exec();
    if (deleted) {
      await this.activityLogsService.log('MESSAGE_DELETE', `Mensaje de ${deleted.email} eliminado`, 'Admin');
    }
    return deleted;
  }
}
