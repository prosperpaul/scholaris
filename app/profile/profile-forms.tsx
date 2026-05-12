"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { changePassword, updateProfile } from "./actions";

export function ProfileForms({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaved, setPwSaved] = useState(false);
  const [, startTransition] = useTransition();

  const onUpdateProfile = (fd: FormData) => {
    setNameError(null);
    setNameSaved(false);
    startTransition(async () => {
      const res = await updateProfile(fd);
      if (!res.ok) setNameError(res.error ?? "Update failed.");
      else setNameSaved(true);
    });
  };

  const onChangePassword = (fd: FormData) => {
    setPwError(null);
    setPwSaved(false);
    startTransition(async () => {
      const res = await changePassword(fd);
      if (!res.ok) setPwError(res.error ?? "Update failed.");
      else {
        setPwSaved(true);
        const form = document.getElementById("password-form") as HTMLFormElement | null;
        form?.reset();
      }
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>Update the name shown across the app.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={onUpdateProfile} className="space-y-4">
            {nameError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {nameError}
              </div>
            )}
            {nameSaved && (
              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700">
                Saved.
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required defaultValue={name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} disabled />
              <p className="text-xs text-muted-foreground">
                Email changes need to be requested from your admin for security.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input value={role} disabled className="capitalize" />
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>Pick a new password — at least 6 characters.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="password-form" action={onChangePassword} className="space-y-4">
            {pwError && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {pwError}
              </div>
            )}
            {pwSaved && (
              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700">
                Password updated.
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <PasswordInput id="password" name="password" required minLength={6} placeholder="At least 6 characters" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <PasswordInput id="confirm" name="confirm" required minLength={6} placeholder="Type it again" />
            </div>
            <Button type="submit">Update password</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
