import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/common/Button';
import { FormField, Input } from '../../components/common/FormFields';
import { registerSchema } from '../../validators/auth';
import { useAuthStore } from '../../store/authStore';
import { homePathForRole } from '../../constants/roles';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  if (isAuthenticated && user) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  const submit = async (values) => {
    try {
      const createdUser = await register(values);
      toast.success('Account created. Welcome to HelpDesk!');
      navigate(homePathForRole(createdUser.role), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create your account. Please try again.'));
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Submit tickets and follow every update in one place."
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
        <FormField label="Full name" htmlFor="register-name" required error={errors.name?.message}>
          <Input
            id="register-name"
            autoComplete="name"
            placeholder="Your name"
            error={errors.name}
            {...field('name')}
          />
        </FormField>

        <FormField label="Email address" htmlFor="register-email" required error={errors.email?.message}>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email}
            {...field('email')}
          />
        </FormField>

        <FormField label="Password" htmlFor="register-password" required error={errors.password?.message}>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="pr-10"
              error={errors.password}
              {...field('password')}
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

        <FormField
          label="Confirm password"
          htmlFor="register-confirm"
          required
          error={errors.confirmPassword?.message}
        >
          <Input
            id="register-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            error={errors.confirmPassword}
            {...field('confirmPassword')}
          />
        </FormField>

        <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
          New accounts are always created with the <strong className="font-semibold">USER</strong>{' '}
          role. Administrator accounts are provisioned separately.
        </div>

        <Button type="submit" size="lg" className="w-full" icon={UserPlus} loading={isLoading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
