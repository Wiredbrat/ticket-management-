import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'sonner';

import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/common/Button';
import { FormField, Input } from '../../components/common/FormFields';
import { loginSchema } from '../../validators/auth';
import { useAuthStore } from '../../store/authStore';
import { homePathForRole, ROLES } from '../../constants/roles';
import { isMockMode } from '../../config';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const demoAccounts = [
  { label: 'Administrator', email: 'admin@helpdesk.com', password: 'Admin@123', role: 'ADMIN' },
  { label: 'User', email: 'user@helpdesk.com', password: 'User@123', role: 'USER' },
];

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated && user) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  const submit = async (values) => {
    try {
      const signedInUser = await login(values);
      toast.success(`Welcome back, ${signedInUser.name.split(' ')[0]}`);
      const from = location.state?.from;
      const roleHome = homePathForRole(signedInUser.role);
      const allowedPrefix = signedInUser.role === ROLES.ADMIN ? '/admin' : '/user';
      navigate(from?.startsWith(allowedPrefix) ? from : roleHome, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to sign in. Please try again.'));
    }
  };

  const fillDemo = (account) => {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to your support workspace.">
      <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
        <FormField label="Email address" htmlFor="login-email" required error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email}
            {...register('email')}
          />
        </FormField>

        <FormField label="Password" htmlFor="login-password" required error={errors.password?.message}>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pr-10"
              error={errors.password}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>

        <Button type="submit" size="lg" className="w-full" icon={LogIn} loading={isLoading}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New here?{' '}
        <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
          Create an account
        </Link>
      </p>

      {isMockMode && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Demo accounts
          </p>
          <div className="mt-3 space-y-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition hover:border-brand-300 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-brand-700 dark:hover:bg-brand-950/40"
              >
                <span>
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {account.label}
                  </span>
                  <span className="ml-2 text-slate-400">{account.email}</span>
                </span>
                <span className="text-brand-600 dark:text-brand-400">Use</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
