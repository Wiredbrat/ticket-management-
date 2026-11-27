import AppShell from '../components/layout/AppShell';
import { navigation } from '../constants/navigation';
import { ROLES } from '../constants/roles';

export default function UserLayout() {
  return <AppShell role={ROLES.USER} items={navigation.USER} />;
}
