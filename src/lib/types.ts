export type ArticleStatus = "Draft" | "Published" | "Archived"
export type CommentStatus = "Pending" | "Approved" | "Rejected"

export interface UserDto {
  id: string
  email: string
  displayName: string
  avatarUrl?: string | null
  bio?: string | null
  roles: string[]
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: UserDto
}

export interface Tag {
  id: string
  name: string
  slug: string
}

export interface TagListItem extends Tag {
  language: string
  articleCount: number
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  language: string
  articleCount: number
}

export interface ArticleListItem {
  id: string
  title: string
  slug: string
  summary: string
  coverImageUrl?: string | null
  status: ArticleStatus
  language: string
  categoryName: string
  categorySlug: string
  authorName: string
  viewCount: number
  likeCount: number
  commentCount: number
  isFeatured: boolean
  tags: Tag[]
  publishedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface ArticleTranslation {
  language: string
  slug: string
  title: string
}

export interface ArticleDetail {
  id: string
  title: string
  slug: string
  summary: string
  contentMarkdown: string
  coverImageUrl?: string | null
  status: ArticleStatus
  language: string
  categoryId: string
  categoryName: string
  categorySlug: string
  authorId: string
  authorName: string
  authorAvatarUrl?: string | null
  viewCount: number
  likeCount: number
  commentCount: number
  likedByCurrentUser: boolean
  tags: Tag[]
  translationGroupId?: string | null
  translations: ArticleTranslation[]
  isFeatured: boolean
  publishedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface Comment {
  id: string
  content: string
  status: CommentStatus
  articleId: string
  userId: string
  userName: string
  userAvatarUrl?: string | null
  parentCommentId?: string | null
  createdAt: string
  replies: Comment[]
}

export interface AdminComment {
  id: string
  content: string
  status: CommentStatus
  articleId: string
  articleTitle: string
  userName: string
  createdAt: string
}

export interface MediaFile {
  id: string
  fileName: string
  url: string
  contentType: string
  size: number
  createdAt: string
}

export interface DashboardStats {
  totalArticles: number
  publishedArticles: number
  draftArticles: number
  totalCategories: number
  totalTags: number
  totalComments: number
  pendingComments: number
  totalUsers: number
  totalViews: number
  recentArticles: {
    id: string
    title: string
    slug: string
    viewCount: number
    createdAt: string
  }[]
  recentComments: {
    id: string
    content: string
    userName: string
    articleTitle: string
    createdAt: string
  }[]
}

export interface LikeResult {
  liked: boolean
  likeCount: number
}

export type ArticleSort = "Latest" | "Updated" | "MostCommented" | "MostViewed"

export interface SiteSettings {
  registrationOpen: boolean
}
