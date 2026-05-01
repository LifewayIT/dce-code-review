export type RootStackParamList = {
  Authenticated: undefined;
  SignIn: undefined;
};

export type TabParamList = {
  Library: undefined;
  Explore: undefined;
  Account: undefined;
};

export type LibraryStackParamList = {
  LibraryHome: undefined;
  CourseDetail: { courseId: string };
  VideoPlayer: { videoId: string; courseId: string; lessonId: string };
};

export type ExploreStackParamList = {
  ExploreHome: undefined;
  CourseDetail: { courseId: string };
};

export type AccountStackParamList = {
  AccountHome: undefined;
  DisplaySettings: undefined;
};
