import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Stethoscope, Code, GraduationCap, Briefcase, Scale, Palette, FlaskConical, Building2, TrendingUp, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const careers = [
  {
    id: "engineering",
    title: "Engineering",
    icon: Code,
    color: "bg-blue-500/10 text-blue-500",
    description: "Build the future with technology",
    paths: ["Software Engineer", "Mechanical Engineer", "Civil Engineer", "Electrical Engineer"],
    skills: ["Problem Solving", "Mathematics", "Physics", "Technical Skills"],
    avgSalary: "$70k - $150k",
    duration: "4 years (B.Tech/B.E.)",
  },
  {
    id: "medicine",
    title: "Medicine & Healthcare",
    icon: Stethoscope,
    color: "bg-red-500/10 text-red-500",
    description: "Save lives and improve health",
    paths: ["Doctor (MBBS)", "Surgeon", "Dentist", "Pharmacist"],
    skills: ["Biology", "Chemistry", "Empathy", "Attention to Detail"],
    avgSalary: "$80k - $300k",
    duration: "5.5+ years (MBBS)",
  },
  {
    id: "masters",
    title: "Higher Education",
    icon: GraduationCap,
    color: "bg-purple-500/10 text-purple-500",
    description: "Specialize and research",
    paths: ["Master's Degree", "PhD", "Research Scientist", "Professor"],
    skills: ["Research", "Critical Thinking", "Writing", "Expertise"],
    avgSalary: "$60k - $120k",
    duration: "2-5 years (Post-grad)",
  },
  {
    id: "business",
    title: "Business & Management",
    icon: Briefcase,
    color: "bg-amber-500/10 text-amber-500",
    description: "Lead organizations and startups",
    paths: ["MBA", "Entrepreneur", "Consultant", "Product Manager"],
    skills: ["Leadership", "Communication", "Strategy", "Finance"],
    avgSalary: "$60k - $200k",
    duration: "2-4 years (BBA/MBA)",
  },
  {
    id: "law",
    title: "Law & Legal",
    icon: Scale,
    color: "bg-slate-500/10 text-slate-500",
    description: "Uphold justice and rights",
    paths: ["Lawyer", "Judge", "Legal Advisor", "Corporate Counsel"],
    skills: ["Argumentation", "Research", "Writing", "Ethics"],
    avgSalary: "$50k - $180k",
    duration: "5 years (LLB)",
  },
  {
    id: "design",
    title: "Design & Creative Arts",
    icon: Palette,
    color: "bg-pink-500/10 text-pink-500",
    description: "Create visual experiences",
    paths: ["UX/UI Designer", "Graphic Designer", "Architect", "Animator"],
    skills: ["Creativity", "Visual Design", "Software Tools", "Communication"],
    avgSalary: "$40k - $120k",
    duration: "3-5 years",
  },
  {
    id: "science",
    title: "Pure Sciences",
    icon: FlaskConical,
    color: "bg-green-500/10 text-green-500",
    description: "Discover and innovate",
    paths: ["Physicist", "Chemist", "Biologist", "Data Scientist"],
    skills: ["Analytical Thinking", "Mathematics", "Lab Skills", "Curiosity"],
    avgSalary: "$50k - $130k",
    duration: "3-5 years (B.Sc/M.Sc)",
  },
  {
    id: "finance",
    title: "Finance & Economics",
    icon: TrendingUp,
    color: "bg-emerald-500/10 text-emerald-500",
    description: "Manage money and markets",
    paths: ["CA/CPA", "Investment Banker", "Financial Analyst", "Economist"],
    skills: ["Mathematics", "Analysis", "Accounting", "Decision Making"],
    avgSalary: "$55k - $200k",
    duration: "3-5 years",
  },
  {
    id: "government",
    title: "Government & Civil Services",
    icon: Building2,
    color: "bg-indigo-500/10 text-indigo-500",
    description: "Serve the nation",
    paths: ["IAS/IPS Officer", "Diplomat", "Policy Maker", "Public Administrator"],
    skills: ["General Knowledge", "Ethics", "Leadership", "Communication"],
    avgSalary: "$40k - $100k",
    duration: "Competitive Exams",
  },
];

const Career = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <PageLayout title="Career Explorer">
      <div className="space-y-4">
        <div className="text-center mb-6 animate-slide-up">
          <h2 className="text-xl font-bold text-foreground">Explore Your Future</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Discover career paths and opportunities
          </p>
        </div>

        <div className="grid gap-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          {careers.map((career, index) => {
            const Icon = career.icon;
            return (
              <Card 
                key={career.id} 
                className="glass border-border/50 hover:border-primary/50 transition-all duration-300 cursor-pointer group"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${career.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{career.title}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {career.description}
                        </CardDescription>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Career Paths</p>
                      <div className="flex flex-wrap gap-1">
                        {career.paths.map((path) => (
                          <span
                            key={path}
                            className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                          >
                            {path}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-muted-foreground">Duration: </span>
                        <span className="text-foreground font-medium">{career.duration}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Salary: </span>
                        <span className="text-primary font-medium">{career.avgSalary}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Key Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {career.skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PageLayout>
  );
};

export default Career;
