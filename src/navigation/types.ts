import { RealmId } from '../data/realms';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Onboarding: undefined;
  Drawer: undefined;
  Settings: undefined;
  PrivacyCenter: undefined;
  Profile: undefined;
  Realm: { realmId: RealmId };
  Rewards: undefined;
  Reports: undefined;
  ReportPreview: { reportId: string };
};

export type TabParamList = {
  Dashboard: undefined;
  Today: undefined;
  Insights: undefined;
};
