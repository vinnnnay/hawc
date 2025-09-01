import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { getAuthHeader, isUnauthorizedError } from "@/lib/auth-utils";
import { Search, Edit2, Eye, Trash2 } from "lucide-react";
import type { TeacherWithUser } from "@/types";

export default function TeachersTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [universityFilter, setUniversityFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const { toast } = useToast();
  const { token, logout } = useAuth();
  const queryClient = useQueryClient();

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ["/api/teachers", { search: searchTerm, university: universityFilter, gender: genderFilter, yearJoined: yearFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (universityFilter && universityFilter !== "all") params.append("university", universityFilter);
      if (genderFilter && genderFilter !== "all") params.append("gender", genderFilter);
      if (yearFilter && yearFilter !== "all") params.append("yearJoined", yearFilter);
      
      const response = await apiRequest("GET", `/api/teachers?${params.toString()}`, undefined, {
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

  const deleteTeacherMutation = useMutation({
    mutationFn: async (teacherId: number) => {
      const response = await apiRequest("DELETE", `/api/teachers/${teacherId}`, undefined, {
        headers: getAuthHeader(token),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teachers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Teacher deleted successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          logout();
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete teacher",
        variant: "destructive",
      });
    },
  });

  const handleDeleteTeacher = (teacherId: number, teacherName: string) => {
    if (confirm(`Are you sure you want to delete ${teacherName}?`)) {
      deleteTeacherMutation.mutate(teacherId);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setUniversityFilter("all");
    setGenderFilter("all");
    setYearFilter("all");
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading teachers...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Teachers Directory</CardTitle>
          <CardDescription>Manage teacher profiles and information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">University:</label>
              <Select value={universityFilter} onValueChange={setUniversityFilter} data-testid="select-university">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Universities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Universities</SelectItem>
                  <SelectItem value="Harvard">Harvard University</SelectItem>
                  <SelectItem value="MIT">MIT</SelectItem>
                  <SelectItem value="Stanford">Stanford University</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Gender:</label>
              <Select value={genderFilter} onValueChange={setGenderFilter} data-testid="select-gender">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Year:</label>
              <Select value={yearFilter} onValueChange={setYearFilter} data-testid="select-year">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                  <SelectItem value="2022">2022</SelectItem>
                  <SelectItem value="2021">2021</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Teachers Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Teacher</TableHead>
                  <TableHead>University</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Year Joined</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No teachers found
                    </TableCell>
                  </TableRow>
                ) : (
                  teachers.map((teacher: TeacherWithUser) => (
                    <TableRow key={teacher.id} data-testid={`row-teacher-${teacher.id}`}>
                      <TableCell>
                        <div className="flex items-center">
                          <div className="h-10 w-10 bg-secondary rounded-full flex items-center justify-center mr-4">
                            <span className="text-sm font-medium">
                              {getInitials(teacher.user.firstName, teacher.user.lastName)}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium" data-testid={`text-name-${teacher.id}`}>
                              {teacher.user.firstName} {teacher.user.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground" data-testid={`text-email-${teacher.id}`}>
                              {teacher.user.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-university-${teacher.id}`}>{teacher.universityName}</TableCell>
                      <TableCell data-testid={`text-gender-${teacher.id}`}>{teacher.gender}</TableCell>
                      <TableCell data-testid={`text-year-${teacher.id}`}>{teacher.yearJoined}</TableCell>
                      <TableCell data-testid={`text-department-${teacher.id}`}>{teacher.department || "—"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-edit-${teacher.id}`}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-view-${teacher.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTeacher(teacher.id, `${teacher.user.firstName} ${teacher.user.lastName}`)}
                            data-testid={`button-delete-${teacher.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
