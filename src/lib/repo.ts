/** Live facts about one repository, as the repo card shows them. */
export type RepoData = {
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  branches: number;
  defaultBranch: string;
};

/** Characters GitHub allows in a repository name. */
export const REPO_NAME = /^[\w.-]{1,100}$/;
