import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Flag, Trash2 } from 'lucide-react-native';
import { PostCard } from '../../src/components/social/PostCard';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { TextInput } from '../../src/components/ui/TextInput';
import { useTheme } from '../../src/providers/ThemeProvider';
import { useAppStore } from '../../src/stores/appStore';
import { useAuthStore } from '../../src/stores/authStore';
import { CURRENT_USER_ID } from '../../src/services/mocks/fixtures';

const REPORT_REASONS = [
  'Spam',
  'Conteúdo ofensivo',
  'Atividade falsa',
  'Outro',
];

export default function FeedPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, fonts, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const posts = useAppStore((s) => s.posts);
  const comments = useAppStore((s) => s.comments);
  const blockedUserIds = useAppStore((s) => s.blockedUserIds);
  const reportedPostIds = useAppStore((s) => s.reportedPostIds);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const addComment = useAppStore((s) => s.addComment);
  const deleteComment = useAppStore((s) => s.deleteComment);
  const reportPost = useAppStore((s) => s.reportPost);

  const [text, setText] = useState('');
  const [showReport, setShowReport] = useState(false);

  const post = useMemo(() => posts.find((item) => item.id === id), [posts, id]);
  const postComments = useMemo(
    () =>
      comments
        .filter((item) => item.postId === id && !blockedUserIds.includes(item.userId))
        .sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [blockedUserIds, comments, id],
  );

  if (!post) {
    return (
      <Screen>
        <Text>Publicação não encontrada.</Text>
        <Button label="Voltar" onPress={() => router.back()} />
      </Screen>
    );
  }

  const submit = () => {
    if (!user) return;
    addComment(post.id, text, {
      userId: user.id,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
    });
    setText('');
  };

  const onReport = (reason: string) => {
    reportPost(post.id, reason);
    setShowReport(false);
    Alert.alert('Denúncia enviada', 'Vamos analisar este conteúdo. Obrigado.');
  };

  return (
    <Screen edges={['top', 'left', 'right']} padded={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 }}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Text variant="bodySmall" color={colors.textSecondary}>
              Voltar
            </Text>
          </Pressable>
          <View style={styles.titleRow}>
            <Text
              style={{
                fontFamily: fonts.barlowExtraBold,
                fontSize: 28,
                textTransform: 'uppercase',
              }}
            >
              Atividade
            </Text>
            <Pressable onPress={() => setShowReport((v) => !v)} hitSlop={8}>
              <Flag size={18} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>

        <Screen scroll padded contentStyle={{ paddingTop: 0 }}>
          <PostCard post={post} onLike={() => toggleLike(post.id)} />

          {reportedPostIds.includes(post.id) ? (
            <Text variant="caption" color={colors.warning} style={{ marginTop: 10 }}>
              Você denunciou esta publicação.
            </Text>
          ) : null}

          {showReport ? (
            <View
              style={[
                styles.reportBox,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Text variant="heading3" style={{ fontSize: 15 }}>
                Denunciar conteúdo
              </Text>
              {REPORT_REASONS.map((reason) => (
                <Pressable key={reason} onPress={() => onReport(reason)} style={styles.reason}>
                  <Text variant="bodySmall">{reason}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Text variant="heading3" style={{ marginTop: 22, marginBottom: 12 }}>
            Comentários
          </Text>

          <View style={{ gap: 12, paddingBottom: 100 }}>
            {postComments.length === 0 ? (
              <Text variant="bodySmall" color={colors.textMuted}>
                Seja o primeiro a comentar.
              </Text>
            ) : (
              postComments.map((comment) => (
                <View
                  key={comment.id}
                  style={[
                    styles.comment,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      borderRadius: radius.lg,
                    },
                  ]}
                >
                  <Avatar
                    uri={comment.avatarUrl}
                    name={comment.displayName}
                    size={36}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="heading3" style={{ fontSize: 14 }}>
                      {comment.displayName}
                    </Text>
                    <Text variant="bodySmall" color={colors.textSecondary}>
                      {comment.text}
                    </Text>
                  </View>
                  {comment.userId === CURRENT_USER_ID || comment.userId === user?.id ? (
                    <Pressable
                      hitSlop={8}
                      onPress={() => deleteComment(comment.id)}
                      accessibilityLabel="Excluir comentário"
                    >
                      <Trash2 size={16} color={colors.textMuted} />
                    </Pressable>
                  ) : null}
                </View>
              ))
            )}
          </View>
        </Screen>

        <View
          style={[
            styles.composer,
            {
              borderTopColor: colors.border,
              backgroundColor: colors.background,
              paddingBottom: Platform.OS === 'ios' ? 24 : 12,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Escreva um comentário..."
            />
          </View>
          <Button
            label="Enviar"
            fullWidth={false}
            disabled={!text.trim()}
            onPress={submit}
            style={{ alignSelf: 'flex-end', marginBottom: 2 }}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  comment: {
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  composer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-end',
  },
  reportBox: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginTop: 12,
  },
  reason: {
    paddingVertical: 8,
  },
});
