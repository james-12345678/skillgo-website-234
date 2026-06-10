import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Clock, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Mentee {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  progress?: number;
}

interface MentorStats {
  totalMentees: number;
  sessionsHeld: number;
  completedTasks: number;
}

const MentorDashboard = () => {
  const [mentees, setMentees] = useState<Mentee[]>([]);
  const [stats, setStats] = useState<MentorStats>({
    totalMentees: 0,
    sessionsHeld: 0,
    completedTasks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMentorData();
  }, []);

  const fetchMentorData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch mentees
      const menteesRes = await apiFetch("/api/mentors/mentees");
      if (menteesRes.ok) {
        const menteesData = await menteesRes.json();
        setMentees(Array.isArray(menteesData) ? menteesData : menteesData.mentees || []);
      } else if (menteesRes.status !== 404) {
        toast.error("Failed to load mentees");
      }

      // Fetch stats
      const statsRes = await apiFetch("/api/mentors/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error("Error fetching mentor data:", error);
      setError("Failed to load mentor data");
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Mentor Dashboard</h1>
        <p className="text-slate-600 mt-2">Manage your mentees and track progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-logo-blue/20 bg-gradient-to-br from-logo-blue/5 to-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-slate-700">Total Mentees</CardTitle>
              <Users className="h-5 w-5 text-logo-blue" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{stats.totalMentees}</p>
          </CardContent>
        </Card>

        <Card className="border-logo-gold/20 bg-gradient-to-br from-logo-gold/5 to-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-slate-700">Sessions Held</CardTitle>
              <Clock className="h-5 w-5 text-logo-gold" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{stats.sessionsHeld}</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-slate-700">Tasks Completed</CardTitle>
              <CheckCircle className="h-5 w-5 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{stats.completedTasks}</p>
          </CardContent>
        </Card>
      </div>

      {/* Mentees Section */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Your Mentees</h2>
          <p className="text-slate-600 text-sm mt-1">
            {mentees.length === 0 ? "No mentees assigned yet" : `${mentees.length} mentee${mentees.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {error && (
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="pt-6">
              <p className="text-destructive text-center">{error}</p>
            </CardContent>
          </Card>
        )}

        {mentees.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground py-8">
                No mentees have been assigned to you yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mentees.map((mentee) => (
              <Card key={mentee.userId} className="border-slate-200 hover:border-logo-blue/30 hover:shadow-md transition-all">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">Name</p>
                      <p className="text-lg font-bold text-slate-900">{mentee.fullName}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">Email</p>
                        <a href={`mailto:${mentee.email}`} className="text-sm text-logo-blue hover:underline break-all">
                          {mentee.email}
                        </a>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground font-medium">Phone</p>
                        <a href={`tel:${mentee.phoneNumber}`} className="text-sm text-logo-blue hover:underline">
                          {mentee.phoneNumber}
                        </a>
                      </div>
                    </div>

                    {mentee.progress !== undefined && (
                      <div>
                        <p className="text-sm text-muted-foreground font-medium mb-2">Progress</p>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-logo-blue to-logo-gold h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(100, mentee.progress)}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{mentee.progress}% complete</p>
                      </div>
                    )}

                    <Button
                      variant="outline"
                      className="w-full text-logo-blue border-logo-blue hover:bg-logo-blue/10"
                      onClick={() => {
                        toast.info("Feature coming soon");
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorDashboard;
