import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client/dist/sockjs';

class WebSocketService {
  constructor() {
    this.client = null;
    this.connected = false;
    this.messageHandlers = [];
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  connect(username, roomId, onConnectCallback) {
    return new Promise((resolve, reject) => {
      try {
        this.client = new Client({
          webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
          connectHeaders: {
            username: username,
            roomId: roomId
          },
          debug: (str) => {
            // Uncomment for debugging
             console.log('STOMP: ' + str);
          },
          reconnectDelay: 5000,
          heartbeatIncoming: 4000,
          heartbeatOutgoing: 4000,
          onConnect: () => {
            console.log('✅ Connected to WebSocket');
            this.connected = true;
            this.reconnectAttempts = 0;
            
            // Subscribe to room topic
            this.client.subscribe(`/topic/chat/${roomId}`, (message) => {
              try {
                const chatMessage = JSON.parse(message.body);
                this.messageHandlers.forEach(handler => handler(chatMessage));
              } catch (error) {
                console.error('Error parsing message:', error);
              }
            });

            // Send join message
            this.sendJoinMessage(username, roomId);
            
            if (onConnectCallback) {
              onConnectCallback();
            }
            resolve();
          },
          onStompError: (frame) => {
            console.error('❌ STOMP error', frame);
            this.connected = false;
            this.handleReconnect();
            reject(new Error('STOMP connection failed'));
          },
          onWebSocketError: (error) => {
            console.error('❌ WebSocket error', error);
            this.connected = false;
            this.handleReconnect();
            reject(error);
          },
          onDisconnect: () => {
            console.log('🔌 Disconnected from WebSocket');
            this.connected = false;
            this.handleReconnect();
          }
        });

        this.client.activate();
      } catch (error) {
        console.error('Connection error:', error);
        reject(error);
      }
    });
  }

  handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Reconnect attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
    }
  }

  disconnect() {
    if (this.client && this.connected) {
      this.client.deactivate();
      this.connected = false;
      this.messageHandlers = [];
      console.log('👋 Disconnected from WebSocket');
    }
  }

  sendMessage(message) {
    if (this.client && this.connected) {
      this.client.publish({
        destination: '/app/chat.send',
        body: JSON.stringify(message)
      });
    } else {
      console.error('❌ Cannot send message: WebSocket not connected');
    }
  }

  sendJoinMessage(username, roomId) {
    if (this.client && this.connected) {
      this.client.publish({
        destination: '/app/chat.join',
        body: JSON.stringify({
          sender: username,
          roomId: roomId,
          type: 'JOIN'
        })
      });
    }
  }

  sendLeaveMessage(username, roomId) {
    if (this.client && this.connected) {
      this.client.publish({
        destination: '/app/chat.leave',
        body: JSON.stringify({
          sender: username,
          roomId: roomId,
          type: 'LEAVE'
        })
      });
    }
  }

  addMessageHandler(handler) {
    this.messageHandlers.push(handler);
  }

  removeMessageHandler(handler) {
    this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
  }

  isConnected() {
    return this.connected;
  }
}

// Create and export a singleton instance
const webSocketService = new WebSocketService();
export default webSocketService;