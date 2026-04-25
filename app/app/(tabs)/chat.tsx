import {
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  View as RNView,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useState, useEffect, useRef } from 'react';
import { authApi, socket } from '@/utils/api';

type Message = {
  id: string;
  from: string;
  msg: string;
  self: boolean;
  timestamp: Date;
};

export default function ChatScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [user, setUser] = useState<any>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    authApi.getUser().then((u) => {
      if (u) {
        setUser(u);
        socket.emit('join_guards');
      }
    });

    socket.on('chat_message', async (data: any) => {
      const currentUser = await authApi.getUser();
      if (data.from === 'supervisor' && data.to === currentUser?.id) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            from: 'Supervisor',
            msg: data.message,
            self: false,
            timestamp: new Date(),
          },
        ]);
      }
    });

    return () => {
      socket.off('chat_message');
    };
  }, []);

  const sendMessage = () => {
    if (!input.trim() || !user) return;
    socket.emit('chat_message', {
      from: user.id,
      fromName: user.name || 'Guard',
      to: 'supervisor',
      message: input.trim(),
      timestamp: new Date(),
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        from: 'You',
        msg: input.trim(),
        self: true,
        timestamp: new Date(),
      },
    ]);
    setInput('');
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <RNView
      style={[
        styles.bubbleWrapper,
        item.self ? styles.wrapperSelf : styles.wrapperOther,
      ]}
    >
      {!item.self && (
        <RNView style={styles.avatarCircle}>
          <Text style={styles.avatarText}>S</Text>
        </RNView>
      )}
      <RNView style={[styles.bubble, item.self ? styles.bubbleSelf : styles.bubbleOther]}>
        {!item.self && (
          <Text style={styles.senderName}>{item.from}</Text>
        )}
        <Text style={[styles.messageText, { color: item.self ? '#fff' : '#222' }]}>
          {item.msg}
        </Text>
        <Text style={[styles.timeText, { color: item.self ? 'rgba(255,255,255,0.6)' : '#aaa' }]}>
          {formatTime(item.timestamp)}
        </Text>
      </RNView>
    </RNView>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 90}
    >
      {/* Header */}
      <View style={[styles.chatHeader, { backgroundColor: colors.surface }]}>
        <RNView style={styles.headerAvatar}>
          <FontAwesome name="shield" size={18} color="#fff" />
        </RNView>
        <RNView>
          <Text style={styles.headerName}>Supervisor</Text>
          <Text style={styles.headerStatus}>🟢 Online</Text>
        </RNView>
      </View>

      {/* Messages */}
      {messages.length === 0 ? (
        <View style={styles.emptyState}>
          <FontAwesome name="comments-o" size={48} color="#bbb" />
          <Text style={styles.emptyText}>No messages yet</Text>
          <Text style={styles.emptySubText}>Send a message to your supervisor below</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {/* Input Bar */}
      <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colorScheme === 'dark' ? '#333' : '#eee' }]}>
        <TextInput
          style={[styles.inputField, { color: colors.text, backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f4f8' }]}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          placeholderTextColor="#aaa"
          returnKeyType="send"
          onSubmitEditing={sendMessage}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: input.trim() ? colors.tint : '#ccc' }]}
          onPress={sendMessage}
          disabled={!input.trim()}
        >
          <FontAwesome name="send" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1976D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerStatus: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  messageList: {
    padding: 16,
    gap: 12,
    paddingBottom: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'transparent',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    opacity: 0.5,
    marginTop: 10,
  },
  emptySubText: {
    fontSize: 13,
    opacity: 0.4,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  bubbleWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
    gap: 8,
  },
  wrapperSelf: {
    justifyContent: 'flex-end',
  },
  wrapperOther: {
    justifyContent: 'flex-start',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1976D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  bubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 18,
  },
  bubbleSelf: {
    backgroundColor: '#1976D2',
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  senderName: {
    fontSize: 11,
    color: '#1976D2',
    fontWeight: '700',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
  },
  inputField: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
