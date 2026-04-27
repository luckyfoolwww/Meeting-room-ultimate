import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { User } from '../models/User';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export interface ReservationEmailData {
  user: User;
  meetingRoomName: string;
  title: string;
  startTime: Date;
  endTime: Date;
  description?: string;
}

export const sendReservationConfirmationEmail = async (data: ReservationEmailData) => {
  try {
    const startTimeStr = new Date(data.startTime).toLocaleString('zh-CN');
    const endTimeStr = new Date(data.endTime).toLocaleString('zh-CN');

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: data.user.email,
      subject: `会议室预约成功 - ${data.meetingRoomName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1890ff;">会议室预约成功</h2>
          <p>尊敬的 ${data.user.name}，</p>
          <p>您的会议室预约已成功创建，详情如下：</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>会议室：</strong>${data.meetingRoomName}</p>
            <p><strong>会议主题：</strong>${data.title}</p>
            <p><strong>开始时间：</strong>${startTimeStr}</p>
            <p><strong>结束时间：</strong>${endTimeStr}</p>
            ${data.description ? `<p><strong>会议描述：</strong>${data.description}</p>` : ''}
          </div>
          <p>请按时参加会议，如有变更请及时取消或修改预约。</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">此邮件由系统自动发送，请勿回复。</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`预约确认邮件已发送至 ${data.user.email}`);
  } catch (error) {
    console.error('发送邮件失败:', error);
    throw error;
  }
};

export const sendReservationApprovalEmail = async (
  data: ReservationEmailData,
  approved: boolean,
  comment?: string
) => {
  try {
    const startTimeStr = new Date(data.startTime).toLocaleString('zh-CN');
    const endTimeStr = new Date(data.endTime).toLocaleString('zh-CN');
    const status = approved ? '已批准' : '已拒绝';

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: data.user.email,
      subject: `会议室预约${status} - ${data.meetingRoomName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${approved ? '#52c41a' : '#ff4d4f'};">
            会议室预约${status}
          </h2>
          <p>尊敬的 ${data.user.name}，</p>
          <p>您的会议室预约申请已${status}：</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>会议室：</strong>${data.meetingRoomName}</p>
            <p><strong>会议主题：</strong>${data.title}</p>
            <p><strong>开始时间：</strong>${startTimeStr}</p>
            <p><strong>结束时间：</strong>${endTimeStr}</p>
            ${comment ? `<p><strong>审批意见：</strong>${comment}</p>` : ''}
          </div>
          ${approved 
            ? '<p>请按时参加会议，如有变更请及时取消或修改预约。</p>' 
            : '<p>如有疑问，请联系管理员。</p>'}
          <p style="color: #999; font-size: 12px; margin-top: 30px;">此邮件由系统自动发送，请勿回复。</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`审批通知邮件已发送至 ${data.user.email}`);
  } catch (error) {
    console.error('发送邮件失败:', error);
    throw error;
  }
};

