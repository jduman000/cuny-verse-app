// Web-only domain logic: input validation schemas and database queries.
export { CreatePost } from "./schemas/post";
export type { CreatePostInput } from "./schemas/post";
export { createPost, listPosts } from "./queries/posts";