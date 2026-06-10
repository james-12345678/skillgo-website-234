import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Pencil, Loader2, Users } from "lucide-react";
import { toast } from "sonner";

interface Mentor {
  mentorId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  classLink: string;
  projectsLink: string;
}

interface MentorDropdown {
  mentorId: number;
  fullName: string;
}

interface PaidTrainee {
  userId: string;
  fullName: string;
}

// Helper function to extract error message from any response format
const extractErrorMessage = (data: any): string | null => {
  if (!data) return null;

  // Direct message field
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }

  // Error field
  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error;
  }

  // Array of errors
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    if (typeof data.errors[0] === 'string') {
      return data.errors[0];
    }
    if (typeof data.errors[0] === 'object' && data.errors[0].message) {
      return data.errors[0].message;
    }
  }

  // Object of errors (validation errors)
  if (typeof data.errors === 'object' && data.errors !== null && !Array.isArray(data.errors)) {
    const firstError = Object.values(data.errors)[0];
    if (typeof firstError === 'string') {
      return firstError;
    }
    if (Array.isArray(firstError) && firstError.length > 0) {
      return String(firstError[0]);
    }
  }

  // Title and detail fields
  if (typeof data.title === 'string' && data.title.trim()) {
    return data.title;
  }
  if (typeof data.detail === 'string' && data.detail.trim()) {
    return data.detail;
  }

  return null;
};

export const MentorManagement = () => {
  const [activeTab, setActiveTab] = useState("manage");
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [mentorDropdown, setMentorDropdown] = useState<MentorDropdown[]>([]);
  const [paidTrainees, setPaidTrainees] = useState<PaidTrainee[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    classLink: "",
    projectsLink: "",
  });

  const [assignData, setAssignData] = useState({
    mentorId: "",
    userId: "",
  });

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    try {
      setLoading(true);
      const response = await apiFetch("/api/mentors?pageNumber=1&pageSize=10");
      if (response.ok) {
        const data = await response.json();
        const mentorsList = Array.isArray(data) ? data : data.items || data.data || [];
        setMentors(mentorsList);
      }
    } catch (error) {
      toast.error("Failed to fetch mentors");
    } finally {
      setLoading(false);
    }
  };

  const fetchMentorDropdown = async () => {
    try {
      const response = await apiFetch("/api/mentors/dropdown");
      if (response.ok) {
        const data = await response.json();
        setMentorDropdown(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch mentors");
    }
  };

  const fetchPaidTrainees = async () => {
    try {
      const response = await apiFetch("/api/mentors/paid-trainees");
      if (response.ok) {
        const data = await response.json();
        setPaidTrainees(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch paid trainees");
    }
  };

  const handleCreateMentor = async () => {
    if (!formData.fullName || !formData.email || !formData.phoneNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const response = await apiFetch("/api/mentors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      // Log response for debugging
      console.log("=== CREATE MENTOR RESPONSE ===");
      console.log("Status:", response.status);
      console.log("OK:", response.ok);
      console.log("Response Data:", JSON.stringify(data, null, 2));
      console.log("=============================");

      // Check for any error message - handles 400, 409, etc.
      const errorMsg = extractErrorMessage(data);
      if (errorMsg && !response.ok) {
        console.error("Mentor Creation Error:", errorMsg);
        toast.error(errorMsg);
        return;
      }

      // Success case
      if (response.ok && data.fullName) {
        toast.success(`${data.fullName} created successfully`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        setFormData({ fullName: "", email: "", phoneNumber: "", classLink: "", projectsLink: "" });
        setIsCreateDialogOpen(false);
        await fetchMentors();
      } else if (!response.ok) {
        toast.error("Failed to create mentor");
      }
    } catch (error) {
      console.error("=== CREATE MENTOR EXCEPTION ===");
      console.error(error);
      console.error("================================");
      toast.error(error instanceof Error ? error.message : "Failed to create mentor");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMentor = async () => {
    if (!editingMentor) return;

    try {
      setLoading(true);
      const response = await apiFetch(`/api/mentors/${editingMentor.mentorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingMentor),
      });

      const data = await response.json();

      // Check for any error message
      const errorMsg = extractErrorMessage(data);
      if (errorMsg && !response.ok) {
        toast.error(errorMsg);
        return;
      }

      // Success case
      if (response.ok && data.fullName) {
        toast.success(`${data.fullName} updated successfully`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsEditDialogOpen(false);
        setEditingMentor(null);
        await fetchMentors();
      } else if (!response.ok) {
        toast.error("Failed to update mentor");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update mentor");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMentor = async (mentorId: number) => {
    if (!confirm("Are you sure you want to delete this mentor?")) return;

    try {
      setLoading(true);
      const response = await apiFetch(`/api/mentors/${mentorId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      // Check for any error message
      const errorMsg = extractErrorMessage(data);
      if (errorMsg && !response.ok) {
        toast.error(errorMsg);
        return;
      }

      // Success case
      if (response.ok) {
        toast.success("Mentor deleted successfully");
        await new Promise(resolve => setTimeout(resolve, 2000));
        await fetchMentors();
      } else if (!response.ok) {
        toast.error("Failed to delete mentor");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete mentor");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignMentor = async () => {
    if (!assignData.mentorId || !assignData.userId) {
      toast.error("Please select both mentor and student");
      return;
    }

    try {
      setLoading(true);
      const response = await apiFetch("/api/mentors/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: parseInt(assignData.mentorId),
          userId: assignData.userId,
        }),
      });

      if (response.ok) {
        toast.success("Mentor assigned successfully");
        setAssignData({ mentorId: "", userId: "" });
        setIsAssignDialogOpen(false);
      } else {
        toast.error("Failed to assign mentor");
      }
    } catch (error) {
      toast.error("Failed to assign mentor");
    } finally {
      setLoading(false);
    }
  };

  const openAssignTab = () => {
    setActiveTab("assign");
    fetchMentorDropdown();
    fetchPaidTrainees();
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid grid-cols-2 gap-2 mb-6 bg-transparent p-0 h-auto border-b border-slate-200/50 pb-4 font-poppins">
        <TabsTrigger
          value="manage"
          className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg transition-all duration-200 data-[state=active]:bg-black/10 data-[state=active]:text-black data-[state=active]:border-b-2 data-[state=active]:border-black border-b-2 border-transparent text-black hover:text-black hover:bg-slate-100/50 text-sm whitespace-nowrap"
        >
          <Users className="h-4 w-4" />
          Manage Mentors
        </TabsTrigger>
        <TabsTrigger
          value="assign"
          onClick={openAssignTab}
          className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg transition-all duration-200 data-[state=active]:bg-black/10 data-[state=active]:text-black data-[state=active]:border-b-2 data-[state=active]:border-black border-b-2 border-transparent text-black hover:text-black hover:bg-slate-100/50 text-sm whitespace-nowrap"
        >
          <Users className="h-4 w-4" />
          Assign Mentors
        </TabsTrigger>
      </TabsList>

      <TabsContent value="manage" className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-900">Mentors List</h3>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-black hover:bg-black/90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Create Mentor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Mentor</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="John Mentor"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@skillgo.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="0700000000"
                  />
                </div>
                <div>
                  <Label htmlFor="classLink">Class Link</Label>
                  <Input
                    id="classLink"
                    value={formData.classLink}
                    onChange={(e) => setFormData({ ...formData, classLink: e.target.value })}
                    placeholder="https://meet.google.com/..."
                  />
                </div>
                <div>
                  <Label htmlFor="projectsLink">Projects Link</Label>
                  <Input
                    id="projectsLink"
                    value={formData.projectsLink}
                    onChange={(e) => setFormData({ ...formData, projectsLink: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateMentor}
                  disabled={loading}
                  className="bg-black hover:bg-black/90 text-white"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Class Link</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mentors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                      No mentors yet
                    </TableCell>
                  </TableRow>
                ) : (
                  mentors.map((mentor) => (
                    <TableRow key={mentor.mentorId}>
                      <TableCell className="font-medium">{mentor.fullName}</TableCell>
                      <TableCell>{mentor.email}</TableCell>
                      <TableCell>{mentor.phoneNumber}</TableCell>
                      <TableCell className="text-sm truncate max-w-xs">{mentor.classLink}</TableCell>
                      <TableCell className="space-x-2">
                        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingMentor(mentor);
                                setIsEditDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Mentor</DialogTitle>
                            </DialogHeader>
                            {editingMentor && (
                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="editFullName">Full Name</Label>
                                  <Input
                                    id="editFullName"
                                    value={editingMentor.fullName}
                                    onChange={(e) =>
                                      setEditingMentor({ ...editingMentor, fullName: e.target.value })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="editEmail">Email</Label>
                                  <Input
                                    id="editEmail"
                                    value={editingMentor.email}
                                    onChange={(e) =>
                                      setEditingMentor({ ...editingMentor, email: e.target.value })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="editPhone">Phone Number</Label>
                                  <Input
                                    id="editPhone"
                                    value={editingMentor.phoneNumber}
                                    onChange={(e) =>
                                      setEditingMentor({ ...editingMentor, phoneNumber: e.target.value })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="editClassLink">Class Link</Label>
                                  <Input
                                    id="editClassLink"
                                    value={editingMentor.classLink}
                                    onChange={(e) =>
                                      setEditingMentor({ ...editingMentor, classLink: e.target.value })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="editProjectsLink">Projects Link</Label>
                                  <Input
                                    id="editProjectsLink"
                                    value={editingMentor.projectsLink}
                                    onChange={(e) =>
                                      setEditingMentor({ ...editingMentor, projectsLink: e.target.value })
                                    }
                                  />
                                </div>
                              </div>
                            )}
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setIsEditDialogOpen(false)}
                                disabled={loading}
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={handleUpdateMentor}
                                disabled={loading}
                                className="bg-black hover:bg-black/90 text-white"
                              >
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {loading ? "Updating..." : "Update"}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteMentor(mentor.mentorId)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="assign" className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-900">Assign Mentors to Students</h3>
          <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-black hover:bg-black/90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Assign Mentor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Mentor to Student</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="mentorSelect">Select Mentor</Label>
                  <Select value={assignData.mentorId} onValueChange={(value) => setAssignData({ ...assignData, mentorId: value })}>
                    <SelectTrigger id="mentorSelect">
                      <SelectValue placeholder="Choose a mentor" />
                    </SelectTrigger>
                    <SelectContent>
                      {mentorDropdown.map((mentor) => (
                        <SelectItem key={mentor.mentorId} value={mentor.mentorId.toString()}>
                          {mentor.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="studentSelect">Select Student</Label>
                  <Select value={assignData.userId} onValueChange={(value) => setAssignData({ ...assignData, userId: value })}>
                    <SelectTrigger id="studentSelect">
                      <SelectValue placeholder="Choose a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {paidTrainees.map((student) => (
                        <SelectItem key={student.userId} value={student.userId}>
                          {student.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAssignMentor}
                  disabled={loading}
                  className="bg-black hover:bg-black/90 text-white"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Assign
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            <ol className="list-decimal list-inside space-y-2">
              <li>Select a mentor from the list</li>
              <li>Select a paid student to assign to that mentor</li>
              <li>Click "Assign" - the student will receive an email with the mentor details</li>
            </ol>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};
