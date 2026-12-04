import { useAppStore } from '../src/stores/appStore';

describe('comments store', () => {
  beforeEach(() => {
    useAppStore.setState({
      comments: [],
      posts: [
        {
          id: 'post-test',
          userId: 'u1',
          type: 'CHECK_IN',
          displayName: 'Tester',
          username: 'tester',
          createdAt: new Date().toISOString(),
          title: 'Treino',
          likesCount: 0,
          commentsCount: 0,
          likedByMe: false,
        },
      ],
      reportedPostIds: [],
    });
  });

  it('adiciona comentário e incrementa contador', () => {
    useAppStore.getState().addComment('post-test', 'Força total', {
      userId: 'u2',
      displayName: 'Ana',
    });

    const state = useAppStore.getState();
    expect(state.comments).toHaveLength(1);
    expect(state.posts[0].commentsCount).toBe(1);
  });

  it('ignora comentário vazio', () => {
    useAppStore.getState().addComment('post-test', '   ', {
      userId: 'u2',
      displayName: 'Ana',
    });
    expect(useAppStore.getState().comments).toHaveLength(0);
  });

  it('registra denúncia sem duplicar', () => {
    useAppStore.getState().reportPost('post-test', 'Spam');
    useAppStore.getState().reportPost('post-test', 'Spam');
    expect(useAppStore.getState().reportedPostIds).toEqual(['post-test']);
  });
});
