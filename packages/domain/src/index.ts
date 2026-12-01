// Web-only domain logic: input validation schemas and database queries.
export { CreatePost } from "./schemas/post";
export type { CreatePostInput } from "./schemas/post";
export { createPost, listPosts } from "./queries/posts";
export { CompleteProfile } from "./schemas/profile";
export type { CompleteProfileInput } from "./schemas/profile";
export { completeProfile } from "./queries/students";
export { CreateChannelPost, CreateReply } from "./schemas/discussion";
export type { CreateChannelPostInput, CreateReplyInput } from "./schemas/discussion";
export { createChannelPost, createReply, joinChannel, listChannelPosts } from "./queries/discussions";
