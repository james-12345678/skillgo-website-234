import { WaitingListForm } from "@/components/WaitingListForm";
import Footer from "@/components/Footer";

const RegisterWaitingList = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Registration Form Section */}
      <section className="py-8 sm:py-12 lg:py-16 bg-slate-50 dark:bg-slate-900/50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-slate-950 p-8 rounded-lg shadow-lg border border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl font-bold text-foreground mb-2 text-center">
                Enroll for the Next Cohort
              </h2>
              <p className="text-sm text-foreground/70 text-center mb-6">
                Fill in your details to get started
              </p>
              <WaitingListForm />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RegisterWaitingList;
