import AppShell from '../components/layout/AppShell';
import { navigation } from '../constants/navigation';
import { ROLES } from '../constants/roles';

export default function AdminLayout() {
  return <AppShell role={ROLES.ADMIN} items={navigation.ADMIN} />;
}
