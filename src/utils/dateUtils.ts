/**
 * Date Utilities
 * Helper functions for formatting chat dates
 */

export function getTimeAgo(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return new Date(timestamp).toLocaleDateString();
}

export function getChatDateGroup(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return 'Last 7 Days';
    if (days < 30) return 'Last 30 Days';
    return 'Older';
}

export function groupConversationsByDate<T extends { createdAt: number }>(
    conversations: T[]
): Record<string, T[]> {
    const groups: Record<string, T[]> = {
        'Today': [],
        'Yesterday': [],
        'Last 7 Days': [],
        'Last 30 Days': [],
        'Older': []
    };

    conversations.forEach(conv => {
        const group = getChatDateGroup(conv.createdAt);
        groups[group].push(conv);
    });

    return groups;
}
