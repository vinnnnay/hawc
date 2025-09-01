import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/header";
import AddTeacherModal from "@/components/teachers/add-teacher-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { getAuthHeader, isUnauthorizedError } from "@/lib/auth-utils";
import { Users, UserCheck, University, Calendar, UserPlus, Download, BarChart3, Upload } from "lucide-react";
import type { Stats, TeacherWithUser } from "@/types";

export default function DashboardPage() {
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const { toast } = useToast();
  const { token, logout } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: async (): Promise<Stats> => {
      const response = await apiRequest("GET", "/api/stats", undefined, {
        headers: getAuthHeader(token),
      });
      return response.json();
    },
    meta: {
      onError: (error: Error) => {
        if (isUnauthorizedError(error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            logout();
          }, 500);
        }
      },
    },
  });

  const { data: recentTeachers = [] } = useQuery({
    queryKey: ["/api/teachers", { limit: 3 }],
    queryFn: async (): Promise<TeacherWithUser[]> => {
      const response = await apiRequest("GET", "/api/teachers", undefined, {
        headers: getAuthHeader(token),
      });
      const teachers = await response.json();
      return teachers.slice(0, 3); // Get only first 3 for recent activity
    },
    meta: {
      onError: (error: Error) => {
        if (isUnauthorizedError(error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            logout();
          }, 500);
        }
      },
    },
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return "Unknown";
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours === 1) return "1 hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "1 day ago";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  return (
    <div className="space-y-6">
      <Header
        title="Dashboard"
        subtitle="Welcome back, manage your teacher data"
        onAddTeacher={() => setShowAddTeacherModal(true)}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Teachers</p>
                <p className="text-3xl font-bold" data-testid="stat-total-teachers">
                  {stats?.totalTeachers || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="text-primary h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-3xl font-bold" data-testid="stat-active-users">
                  {stats?.activeUsers || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <UserCheck className="text-green-600 h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Universities</p>
                <p className="text-3xl font-bold" data-testid="stat-universities">
                  {stats?.universities || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <University className="text-blue-600 h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Month</p>
                <p className="text-3xl font-bold" data-testid="stat-this-month">
                  {stats?.thisMonth || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="text-purple-600 h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Teachers */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Teachers</CardTitle>
            <CardDescription>Newly registered teachers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTeachers.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No recent teachers</p>
              ) : (
                recentTeachers.map((teacher) => (
                  <div key={teacher.id} className="flex items-center space-x-4" data-testid={`recent-teacher-${teacher.id}`}>
                    <div className="h-10 w-10 bg-secondary rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {getInitials(teacher.user.firstName, teacher.user.lastName)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {teacher.user.firstName} {teacher.user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {teacher.universityName} • {teacher.department || "No department"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {getTimeAgo(teacher.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="flex flex-col items-center p-4 h-auto"
                onClick={() => setShowAddTeacherModal(true)}
                data-testid="quick-action-add-teacher"
              >
                <UserPlus className="h-6 w-6 mb-2 text-primary" />
                <span className="text-sm font-medium">Add Teacher</span>
              </Button>

              <Button
                variant="outline"
                className="flex flex-col items-center p-4 h-auto"
                data-testid="quick-action-export"
              >
                <Download className="h-6 w-6 mb-2 text-green-600" />
                <span className="text-sm font-medium">Export Data</span>
              </Button>

              <Button
                variant="outline"
                className="flex flex-col items-center p-4 h-auto"
                data-testid="quick-action-reports"
              >
                <BarChart3 className="h-6 w-6 mb-2 text-blue-600" />
                <span className="text-sm font-medium">View Reports</span>
              </Button>

              <Button
                variant="outline"
                className="flex flex-col items-center p-4 h-auto"
                data-testid="quick-action-import"
              >
                <Upload className="h-6 w-6 mb-2 text-purple-600" />
                <span className="text-sm font-medium">Bulk Import</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <AddTeacherModal
        open={showAddTeacherModal}
        onOpenChange={setShowAddTeacherModal}
      />
    </div>
  );
}
