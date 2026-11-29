import { supabaseAdmin } from '../supabase';
import { AuthContext } from '../auth';
import { sendExpoPushNotificationToUser } from '../expo-push';

export interface Notification {
  id: string;
  user_id: string;
  store_id?: string | null;
  type: string;
  priority: string;
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

export interface CreateNotificationInput {
  user_id: string;
  store_id?: string | null;
  type: string;
  priority?: string;
  title: string;
  message: string;
  data?: any;
  sendPush?: boolean;
}

export class NotificationService {
  static async getNotifications(
    userId: string,
    auth?: AuthContext,
    filters?: {
      unread_only?: boolean;
      limit?: number;
      store_id?: string;
    }
  ): Promise<Notification[]> {
    let query = supabaseAdmin
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (auth && auth.role === 'super_admin') {
      // Super admin sees all platform notifications, optionally scoped to a store
      if (filters?.store_id) {
        query = query.eq('store_id', filters.store_id);
      }
    } else if (auth && auth.storeId) {
      // Store admin/attendant sees notifications for their store or user
      query = query.or(`user_id.eq.${userId},store_id.eq.${auth.storeId}`);
    } else {
      query = query.eq('user_id', userId);
    }

    if (filters?.unread_only) {
      query = query.eq('is_read', false);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch notifications: ${error.message}`);
    }

    return data || [];
  }

  static async getUnreadCount(userId: string, auth?: AuthContext, storeId?: string): Promise<number> {
    let query = supabaseAdmin
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false);

    if (auth && auth.role === 'super_admin') {
      // Super admin unread count across platform, optionally scoped to a store
      if (storeId) {
        query = query.eq('store_id', storeId);
      }
    } else if (auth && auth.storeId) {
      query = query.or(`user_id.eq.${userId},store_id.eq.${auth.storeId}`);
    } else {
      query = query.eq('user_id', userId);
    }

    const { count, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch unread count: ${error.message}`);
    }

    return count || 0;
  }

  static async createNotification(input: CreateNotificationInput): Promise<Notification> {
    const { data, error } = await supabaseAdmin
      .from('notifications')
      .insert({
        ...input,
        priority: input.priority || 'medium',
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create notification: ${error.message}`);
    }

    if (input.sendPush !== false) {
      try {
        await sendExpoPushNotificationToUser(
          input.user_id,
          input.title,
          input.message,
          input.data
        );
      } catch (pushError) {
        console.error('Failed to send push notification:', pushError);
      }
    }

    return data;
  }

  static async markAsRead(notificationId: string, auth: AuthContext): Promise<Notification> {
    let query = supabaseAdmin
      .from('notifications')
      .update({ 
        is_read: true,
        read_at: new Date().toISOString()
      })
      .eq('id', notificationId);

    if (auth.role !== 'super_admin') {
      if (auth.storeId) {
        // Can mark as read if owned by user or store
      } else {
        query = query.eq('user_id', auth.userId);
      }
    }

    const { data, error } = await query.select().single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error('Forbidden');
      }
      throw new Error(`Failed to mark notification as read: ${error.message}`);
    }

    return data;
  }

  static async markAllAsRead(userId: string, auth: AuthContext): Promise<void> {
    let query = supabaseAdmin
      .from('notifications')
      .update({ 
        is_read: true,
        read_at: new Date().toISOString()
      })
      .eq('is_read', false);

    if (auth.role !== 'super_admin') {
      if (auth.storeId) {
        query = query.or(`user_id.eq.${userId},store_id.eq.${auth.storeId}`);
      } else {
        query = query.eq('user_id', userId);
      }
    } else {
      query = query.eq('user_id', userId);
    }

    const { error } = await query;

    if (error) {
      throw new Error(`Failed to mark all notifications as read: ${error.message}`);
    }
  }

  static async deleteNotification(notificationId: string, auth: AuthContext): Promise<void> {
    const { data: notification } = await supabaseAdmin
      .from('notifications')
      .select('user_id, store_id')
      .eq('id', notificationId)
      .single();

    if (!notification) {
      throw new Error('Notification not found');
    }

    if (auth.role !== 'super_admin' && auth.userId !== notification.user_id) {
      if (!auth.storeId || auth.storeId !== notification.store_id) {
        throw new Error('Forbidden');
      }
    }

    const { error } = await supabaseAdmin
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) {
      throw new Error(`Failed to delete notification: ${error.message}`);
    }
  }

  static async broadcastNotification(
    userIds: string[],
    storeId: string | null,
    type: string,
    title: string,
    message: string,
    data?: any,
    priority: string = 'medium',
    sendPush: boolean = true
  ): Promise<void> {
    const notifications = userIds.map((user_id) => ({
      user_id,
      store_id: storeId || null,
      type,
      priority,
      title,
      message,
      data,
    }));

    const { error } = await supabaseAdmin
      .from('notifications')
      .insert(notifications);

    if (error) {
      throw new Error(`Failed to broadcast notifications: ${error.message}`);
    }

    if (sendPush) {
      for (const userId of userIds) {
        try {
          await sendExpoPushNotificationToUser(userId, title, message, data);
        } catch (pushError) {
          console.error(`Failed to send push notification to user ${userId}:`, pushError);
        }
      }
    }
  }
}
