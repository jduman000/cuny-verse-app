// Web-only domain logic: input validation schemas and database queries.
export { CreatePost } from "./schemas/post";
export type { CreatePostInput } from "./schemas/post";
export { createPost, listPosts } from "./queries/posts";export { CompleteProfile } from "./schemas/profile";
export type { CompleteProfileInput } from "./schemas/profile";
export { completeProfile } from "./queries/students";
