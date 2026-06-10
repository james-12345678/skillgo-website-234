import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Link as LinkIcon, BookOpen, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface MentorInfo {
  mentorId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  classLink: string;
  projectsLink: string;
  createdById?: string;
  createdBy?: string | null;
  modifiedById?: string;
  modifiedBy?: string | null;
}

const Mentor = () => {
  const [mentor, setMentor] = useState<MentorInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyMentor();
  }, []);

  const fetchMyMentor = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await apiFetch("/api/mentors/my-mentor");
      
      if (response.ok) {
        const data = await response.json();
        setMentor(data);
      } else if (response.status === 404) {
        setError("No mentor assigned yet");
      } else {
        setError("Failed to load mentor information");
      }
    } catch (error) {
      console.error("Error fetching mentor:", error);
      setError("Failed to load mentor information");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-logo-blue" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="pt-6">
            <p className="text-destructive text-center">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">No mentor has been assigned to you yet.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-logo-blue/20 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-logo-blue/10 to-logo-gold/5 pb-6">
          <CardTitle className="text-2xl text-logo-blue">Your Mentor</CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
          <div className="space-y-6">
            {/* Mentor Name */}
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-2">Mentor Name</p>
              <p className="text-2xl font-bold text-slate-900">{mentor.fullName}</p>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-logo-blue mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Email</p>
                  <a href={`mailto:${mentor.email}`} className="text-logo-blue hover:underline break-all">
                    {mentor.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-logo-blue mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Phone Number</p>
                  <a href={`tel:${mentor.phoneNumber}`} className="text-logo-blue hover:underline">
                    {mentor.phoneNumber}
                  </a>
                </div>
              </div>
            </div>

            {/* Class Link */}
            {mentor.classLink && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 border border-blue-200">
                <LinkIcon className="h-5 w-5 text-logo-blue mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground font-medium mb-2">Class Link</p>
                  <a
                    href={mentor.classLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-logo-blue hover:underline break-all block"
                  >
                    {mentor.classLink}
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 text-logo-blue border-logo-blue hover:bg-logo-blue hover:text-white"
                    onClick={() => window.open(mentor.classLink, "_blank")}
                  >
                    Join Class
                  </Button>
                </div>
              </div>
            )}

            {/* Projects Link */}
            {mentor.projectsLink && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <BookOpen className="h-5 w-5 text-emerald-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground font-medium mb-2">Projects Overview</p>
                  <a
                    href={mentor.projectsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 hover:underline break-all block"
                  >
                    {mentor.projectsLink}
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 text-emerald-600 border-emerald-600 hover:bg-emerald-600 hover:text-white"
                    onClick={() => window.open(mentor.projectsLink, "_blank")}
                  >
                    View Projects
                  </Button>
                </div>
              </div>
            )}

            {/* Quick Action */}
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-4">
                Need to reach out? You can email your mentor or join the class link above.
              </p>
              <div className="flex gap-3">
                <Button
                  asChild
                  className="flex-1 bg-logo-blue hover:bg-logo-blue/90 text-white"
                >
                  <a href={`mailto:${mentor.email}`}>Send Email</a>
                </Button>
                {mentor.classLink && (
                  <Button
                    asChild
                    variant="outline"
                    className="flex-1 border-logo-blue text-logo-blue hover:bg-logo-blue/10"
                  >
                    <a href={mentor.classLink} target="_blank" rel="noopener noreferrer">
                      Join Class
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Mentor;
