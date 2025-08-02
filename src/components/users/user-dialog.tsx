
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePOS } from "@/contexts/pos-context";
import type { User } from "@/lib/types";
import { useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useToast } from "@/hooks/use-toast";

const userSchemaBase = z.object({
  name: z.string().min(1, "Name is required"),
  username: z.string().min(1, "Username is required"),
  role: z.enum(['admin', 'cashier']),
});

const userSchemaNew = userSchemaBase.extend({
  password: z.string().min(4, "Password must be at least 4 characters"),
});

const userSchemaEdit = userSchemaBase.extend({
  password: z.string().min(4, "Password must be at least 4 characters").optional().or(z.literal('')),
});


interface UserDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user?: User;
  allUsers: User[];
}

export function UserDialog({
  isOpen,
  setIsOpen,
  user,
  allUsers,
}: UserDialogProps) {
  const { dispatch } = usePOS();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof userSchemaNew | typeof userSchemaEdit>>({
    resolver: zodResolver(user ? userSchemaEdit : userSchemaNew),
    defaultValues: user
      ? { ...user, password: "" }
      : {
          name: "",
          username: "",
          role: "cashier",
          password: "",
        },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(
        user
          ? { name: user.name, username: user.username, role: user.role, password: "" }
          : { name: "", username: "", role: "cashier", password: "" }
      );
    }
  }, [isOpen, user, form]);

  const onSubmit = (data: z.infer<typeof userSchemaNew | typeof userSchemaEdit>) => {
    // Check for unique username
    if (allUsers.some(u => u.username.toLowerCase() === data.username.toLowerCase() && u.id !== user?.id)) {
        form.setError("username", { message: "Username is already taken." });
        return;
    }
    
    if (user) { // Editing existing user
      const payload: User = {
        id: user.id,
        name: data.name,
        username: data.username,
        role: data.role,
      };
      // Only update password if a new one was entered
      if (data.password) {
        payload.password = data.password;
      } else {
        payload.password = user.password;
      }
      dispatch({ type: "UPDATE_USER", payload });
      toast({ title: "User updated successfully." });
    } else { // Creating new user
      dispatch({
        type: "ADD_USER",
        payload: {
          id: new Date().toISOString(),
          ...data,
          password: data.password!, // Schema ensures it exists
        },
      });
      toast({ title: "User created successfully." });
    }
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Add User"}</DialogTitle>
          <DialogDescription>
            {user
              ? "Update the user's details and role."
              : "Create a new user account."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. johndoe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                   <FormControl>
                    <Input type="password" placeholder={user ? "Leave blank to keep current" : "Set a password"} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="cashier">Cashier</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">
                {user ? "Save Changes" : "Create User"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
