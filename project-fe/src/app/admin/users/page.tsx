"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userAPI } from "@/lib/api";
import { User } from "@/types";
import { format } from "date-fns";
import { Navigation } from "@/components/Navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  Users,
  UserCheck,
  UserX,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Download,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    userId: number | null;
    username: string;
  }>({
    open: false,
    userId: null,
    username: "",
  });

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () =>
      userAPI.getAll().then((res) => {
        return res.data;
      }),
  });

  const { data: pendingUsers } = useQuery<User[]>({
    queryKey: ["pendingUsers"],
    queryFn: () => userAPI.getPending().then((res) => res.data),
  });

  const activateMutation = useMutation({
    mutationFn: (id: number) => userAPI.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["pendingUsers"] });
      toast.success("User activated successfully");
    },
    onError: () => {
      toast.error("Failed to activate user");
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => userAPI.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User deactivated successfully");
    },
    onError: () => {
      toast.error("Failed to deactivate user");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["pendingUsers"] });
      setDeleteConfirm({ open: false, userId: null, username: "" });
      toast.success("User deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete user");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            User Management
          </h1>
          <p className="text-muted-foreground">
            Manage users and their access to the library
          </p>
        </div>

        {/* Pending Users Section */}
        {pendingUsers && pendingUsers.length > 0 && (
          <Card className="mb-8 border-2 border-orange-200 dark:border-orange-900/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600" />
                <CardTitle>Pending Activation</CardTitle>
              </div>
              <CardDescription>
                {pendingUsers.length} user{pendingUsers.length !== 1 ? "s" : ""}{" "}
                waiting for approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">
                          {user.username}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.phone}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => activateMutation.mutate(user.id)}
                              disabled={activateMutation.isPending}
                            >
                              <UserCheck className="h-4 w-4 mr-2" />
                              Activate
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setDeleteConfirm({
                                  open: true,
                                  userId: user.id,
                                  username: user.username,
                                });
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Users Section */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <CardTitle>All Users</CardTitle>
            </div>
            <CardDescription>
              Complete list of all registered users in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>ID Document</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users?.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.username}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.phone}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.role === "ADMIN" ? "default" : "secondary"
                          }
                        >
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isActive ? "default" : "destructive"}
                          className="gap-1"
                        >
                          {user.isActive ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              Active
                            </>
                          ) : (
                            <>
                              <UserX className="h-3 w-3" />
                              Inactive
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.idDocumentPath &&
                        user.idDocumentPath.trim() !== "" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              try {
                                const response =
                                  await userAPI.downloadIdDocument(user.id);
                                const blob = new Blob([response.data]);
                                const url = window.URL.createObjectURL(blob);
                                const link = document.createElement("a");
                                link.href = url;

                                // Extract filename from response headers or use default
                                const contentDisposition =
                                  response.headers["content-disposition"] ||
                                  response.headers["Content-Disposition"];
                                let filename = `id_document_${user.username}`;

                                // Determine file extension from content type or path
                                const contentType =
                                  response.headers["content-type"] ||
                                  response.headers["Content-Type"] ||
                                  "";
                                let extension = ".pdf";
                                if (
                                  contentType.includes("jpeg") ||
                                  contentType.includes("jpg")
                                ) {
                                  extension = ".jpg";
                                } else if (contentType.includes("png")) {
                                  extension = ".png";
                                } else if (contentType.includes("pdf")) {
                                  extension = ".pdf";
                                }

                                if (contentDisposition) {
                                  const filenameMatch =
                                    contentDisposition.match(
                                      /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
                                    );
                                  if (filenameMatch && filenameMatch[1]) {
                                    filename = filenameMatch[1].replace(
                                      /['"]/g,
                                      ""
                                    );
                                  } else {
                                    filename = filename + extension;
                                  }
                                } else {
                                  filename = filename + extension;
                                }

                                link.setAttribute("download", filename);
                                document.body.appendChild(link);
                                link.click();
                                link.remove();
                                window.URL.revokeObjectURL(url);
                                toast.success(
                                  "ID document downloaded successfully"
                                );
                              } catch (error: any) {
                                console.error("Download error:", error);
                                toast.error(
                                  error.response?.data?.message ||
                                    "Failed to download ID document"
                                );
                              }
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            No document
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(user.createdAt), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {user.isActive ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deactivateMutation.mutate(user.id)}
                              disabled={deactivateMutation.isPending}
                            >
                              <UserX className="h-4 w-4 mr-2" />
                              Deactivate
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => activateMutation.mutate(user.id)}
                              disabled={activateMutation.isPending}
                            >
                              <UserCheck className="h-4 w-4 mr-2" />
                              Activate
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setDeleteConfirm({
                                open: true,
                                userId: user.id,
                                username: user.username,
                              });
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteConfirm.open}
          onOpenChange={(open) =>
            setDeleteConfirm({ open, userId: null, username: "" })
          }
          onConfirm={() => {
            if (deleteConfirm.userId) {
              deleteMutation.mutate(deleteConfirm.userId);
            }
          }}
          title="Delete User"
          description={`Are you sure you want to delete user "${deleteConfirm.username}"? This action cannot be undone and will permanently remove the user and all their associated data from the system.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="destructive"
        />
      </div>
    </div>
  );
}
