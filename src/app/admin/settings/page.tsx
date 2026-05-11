'use client';

import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth-store';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account and platform settings" />
      <div className="max-w-2xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Name</Label><Input defaultValue={user?.name} /></div>
                <div className="space-y-2"><Label>Email</Label><Input defaultValue={user?.email} disabled /></div>
              </div>
              <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => toast.success('Profile updated!')}>Save Changes</Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader><CardTitle className="text-base">Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {['Email notifications', 'Push notifications', 'Weekly digest'].map((item) => (
                <div key={item} className="flex items-center justify-between">
                  <Label>{item}</Label>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader><CardTitle className="text-base">Danger Zone</CardTitle></CardHeader>
            <CardContent>
              <Separator className="mb-4" />
              <p className="text-sm text-muted-foreground mb-4">Once you delete your account, there is no going back.</p>
              <Button variant="destructive">Delete Account</Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
