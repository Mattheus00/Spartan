import type { Comment } from '../../types/models';

export const mockComments: Comment[] = [
  {
    id: 'c1',
    postId: 'post-1',
    userId: 'user-ana',
    displayName: 'Ana Ribeiro',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    text: 'Ritmo absurdo. Disciplina pura.',
    createdAt: '2026-03-11T08:10:00.000Z',
  },
  {
    id: 'c2',
    postId: 'post-1',
    userId: 'user-bruno',
    displayName: 'Bruno Martins',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    text: 'Vamos subir juntos no ranking.',
    createdAt: '2026-03-11T08:40:00.000Z',
  },
  {
    id: 'c3',
    postId: 'post-2',
    userId: 'user-lucas',
    displayName: 'Lucas Costa',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    text: 'Check-in bruto. Respeito.',
    createdAt: '2026-03-11T12:40:00.000Z',
  },
  {
    id: 'c4',
    postId: 'post-4',
    userId: 'user-camila',
    displayName: 'Camila Torres',
    avatarUrl:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    text: 'Pernas no limite. Mais um dia vencido.',
    createdAt: '2026-03-10T09:10:00.000Z',
  },
];
