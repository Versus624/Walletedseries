import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Loader2, AlertCircle } from "lucide-react";
import { z } from "zod";

import { useCreateRegistration } from "@/hooks/use-registrations";
import { useCohorts } from "@/hooks/use-cohorts";
import { insertRegistrationSchema } from "@shared/schema";
import { Navigation } from "@/components/Navigation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Extend the schema with client-side specific validations if needed,
// but for now we'll use the one from shared/schema directly.
// We need to parse URL params for cohort ID pre-selection
const formSchema = insertRegistrationSchema.extend({
    // Override boolean fields to accept strings from radio buttons if needed, then coerce
    // but React Hook Form handles booleans well with Radio/Checkbox
});

type FormValues = z.infer<typeof insertRegistrationSchema>;

const STEPS = [
  { id: 1, title: "Basics" },
  { id: 2, title: "Tech Check" },
  { id: 3, title: "Business" },
  { id: 4, title: "Operations" },
  { id: 5, title: "Market" },
  { id: 6, title: "Vision" },
];

export default function Apply() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const preSelectedCohortId = searchParams.get("cohort");
  const paymentCancelled = searchParams.get("cancelled") === "true";
  
  const [step, setStep] = useState(1);
  const { data: cohorts, isLoading: isLoadingCohorts } = useCohorts();
  const { mutate: createRegistration, isPending } = useCreateRegistration();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(insertRegistrationSchema),
    defaultValues: {
      cohortId: preSelectedCohortId ? parseInt(preSelectedCohortId) : undefined,
      hasIphone: false,
      hasBankAccount: false,
      willingKyc: false,
      hasSoldBefore: false,
      willingToAttend: false,
      consentUpdates: false,
      paymentMethods: "",
      priceRange: "",
      marketAvailability: "",
      operatingTime: "",
    },
    mode: "onChange",
  });

  const onSubmit = (data: FormValues) => {
    createRegistration(data);
  };

  const nextStep = async () => {
    // Validate current step fields before moving
    let fieldsToValidate: any[] = [];
    
    switch(step) {
      case 1: fieldsToValidate = ['cohortId', 'businessName', 'firstName', 'lastName', 'email', 'phone', 'location', 'website', 'category']; break;
      case 2: fieldsToValidate = ['hasIphone', 'iphoneModel', 'comfortableWithPayments']; break;
      case 3: fieldsToValidate = ['hasLlc', 'llcState', 'hasEin', 'hasBankAccount', 'willingKyc']; break;
      case 4: fieldsToValidate = ['operatingTime', 'acceptsDigitalPayments', 'paymentMethods']; break;
      case 5: fieldsToValidate = ['marketAvailability', 'productsToSell', 'priceRange', 'hasSoldBefore']; break;
      case 6: fieldsToValidate = ['goals', 'successVision', 'willingToAttend', 'communicationPref', 'accommodations', 'consentUpdates']; break;
    }

    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      setStep(s => Math.min(s + 1, STEPS.length));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setStep(s => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper for rendering inputs
  const renderInput = (name: keyof FormValues, label: string, placeholder?: string, type: string = "text") => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input 
              placeholder={placeholder} 
              type={type} 
              {...field} 
              value={field.value as string || ''}
              className="bg-white/5 border-white/10 focus:border-primary/50"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <div className="min-h-screen bg-background text-white pb-20">
      <Navigation />
      
      <div className="pt-32 pb-12 px-4 max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">Vendor Application</h1>
          <p className="text-muted-foreground">Complete the form below to apply for the next cohort. A $25 application fee is required at submission.</p>
          {paymentCancelled && (
            <div className="mt-4 p-4 rounded-md border border-destructive/50 bg-destructive/10 text-destructive text-sm" data-testid="text-payment-cancelled">
              <AlertCircle className="inline w-4 h-4 mr-2" />
              Payment was cancelled. Please fill out the form and try again.
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-12 relative">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${(step / STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-4 text-xs font-mono uppercase tracking-widest text-muted-foreground">
            <span>Step {step} of {STEPS.length}</span>
            <span>{STEPS[step-1].title}</span>
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  
                  {/* STEP 1: BASICS */}
                  {step === 1 && (
                    <>
                      <FormField
                        control={form.control}
                        name="cohortId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Select Cohort</FormLabel>
                            <Select 
                              onValueChange={(val) => field.onChange(parseInt(val))} 
                              defaultValue={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Choose a starting month" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {isLoadingCohorts ? (
                                  <SelectItem value="loading" disabled>Loading cohorts...</SelectItem>
                                ) : (
                                  cohorts?.map((c) => (
                                    <SelectItem 
                                      key={c.id} 
                                      value={c.id.toString()}
                                      disabled={c.isFull || c.occupiedSeats >= c.totalSeats}
                                    >
                                      {c.name} {(c.isFull || c.occupiedSeats >= c.totalSeats) ? '(Full)' : ''}
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {renderInput("businessName", "Business Name", "Your legal or operating name")}
                      <div className="grid grid-cols-2 gap-4">
                        {renderInput("firstName", "First Name", "Your first name")}
                        {renderInput("lastName", "Last Name", "Your last name")}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {renderInput("email", "Email Address", "hello@example.com", "email")}
                        {renderInput("phone", "Phone Number", "(404) 555-0123", "tel")}
                      </div>

                      {renderInput("location", "City & State", "e.g., Atlanta, GA")}
                      {renderInput("website", "Website / Instagram", "https://instagram.com/...")}
                      
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Food">Food & Beverage</SelectItem>
                                <SelectItem value="Retail">Retail & Goods</SelectItem>
                                <SelectItem value="Art">Art & Creative</SelectItem>
                                <SelectItem value="Fashion">Fashion / Vintage Clothing</SelectItem>
                                <SelectItem value="Beauty">Beauty Products</SelectItem>
                                <SelectItem value="Accessories">Accessories</SelectItem>
                                <SelectItem value="Services">Services</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* STEP 2: TECH CHECK */}
                  {step === 2 && (
                    <>
                      <div className="bg-primary/10 border border-primary/20 p-6 rounded-xl flex items-start gap-4">
                        <AlertCircle className="text-primary w-6 h-6 shrink-0 mt-1" />
                        <div>
                          <h4 className="text-primary font-bold mb-2">Device Requirements</h4>
                          <p className="text-sm text-primary/80">
                            This program requires an iPhone X or newer. We use iOS-exclusive payment and content creation tools throughout the curriculum. You must also bring a laptop or computer to all workshop sessions.
                          </p>
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name="hasIphone"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Do you have an iPhone?</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={(val) => field.onChange(val === 'true')}
                                defaultValue={field.value ? 'true' : 'false'}
                                className="flex flex-col space-y-1"
                              >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="true" />
                                  </FormControl>
                                  <FormLabel className="font-normal">Yes, I have an iPhone</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="false" />
                                  </FormControl>
                                  <FormLabel className="font-normal">No, I use Android/Other</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {form.watch('hasIphone') && (
                        renderInput("iphoneModel", "Which iPhone model?", "e.g., iPhone 13 Pro")
                      )}
                      
                      {/* If no iphone, we should technically block or warn, but for now just collecting data */}
                      {!form.watch('hasIphone') && (
                         <FormField
                          control={form.control}
                          name="iphoneModel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Device Info</FormLabel>
                              <FormControl>
                                <Input placeholder="What phone do you use?" {...field} value={field.value as string || ''} className="bg-white/5 border-white/10" />
                              </FormControl>
                              <FormDescription>We may not be able to accept non-iPhone users at this time.</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <FormField
                        control={form.control}
                        name="comfortableWithPayments"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Comfort with Mobile Payments</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Very Comfortable</SelectItem>
                                <SelectItem value="Somewhat">Somewhat / Learning</SelectItem>
                                <SelectItem value="No">Not Comfortable</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* STEP 3: BUSINESS STRUCTURE */}
                  {step === 3 && (
                    <>
                      <FormField
                        control={form.control}
                        name="hasLlc"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Do you have an LLC?</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Yes</SelectItem>
                                <SelectItem value="No">No</SelectItem>
                                <SelectItem value="In progress">In Progress</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {form.watch('hasLlc') === 'Yes' && (
                        renderInput("llcState", "State of Incorporation", "e.g., Georgia")
                      )}

                      <FormField
                        control={form.control}
                        name="hasEin"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Do you have an EIN?</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Yes</SelectItem>
                                <SelectItem value="No">No</SelectItem>
                                <SelectItem value="In progress">In Progress</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 gap-4 pt-4 border-t border-white/10">
                         <FormField
                            control={form.control}
                            name="hasBankAccount"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-white/10 p-4">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <FormLabel>Business Bank Account</FormLabel>
                                  <FormDescription>
                                    I have a dedicated bank account for my business.
                                  </FormDescription>
                                </div>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="willingKyc"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-white/10 p-4">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <FormLabel>KYC Willingness</FormLabel>
                                  <FormDescription>
                                    I am willing to provide identity verification (SSN/ID) for payment processing setup.
                                  </FormDescription>
                                </div>
                              </FormItem>
                            )}
                          />
                      </div>
                    </>
                  )}

                  {/* STEP 4: OPERATIONS */}
                  {step === 4 && (
                    <>
                      <FormField
                        control={form.control}
                        name="operatingTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>How long have you been operating?</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-operating-time" className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Less than 6 months">Less than 6 months</SelectItem>
                                <SelectItem value="6 months - 1 year">6 months - 1 year</SelectItem>
                                <SelectItem value="1 - 2 years">1 - 2 years</SelectItem>
                                <SelectItem value="2 - 5 years">2 - 5 years</SelectItem>
                                <SelectItem value="5+ years">5+ years</SelectItem>
                                <SelectItem value="Haven't started yet">Haven't started yet</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="acceptsDigitalPayments"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Do you currently accept digital payments?</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select option" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Yes, primarily</SelectItem>
                                <SelectItem value="Mixed">Mixed cash/digital</SelectItem>
                                <SelectItem value="No">No, cash only</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="paymentMethods"
                        render={({ field }) => {
                          const selected = field.value ? field.value.split(", ").filter(Boolean) : [];
                          const toggle = (method: string) => {
                            const updated = selected.includes(method)
                              ? selected.filter((m) => m !== method)
                              : [...selected, method];
                            field.onChange(updated.join(", "));
                          };
                          const paymentOptions = ["Cash", "Cash App", "Zelle", "Venmo", "PayPal", "Square", "Stripe", "Apple Pay", "Other"];
                          return (
                            <FormItem>
                              <FormLabel>Current Payment Methods (select all that apply)</FormLabel>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                                {paymentOptions.map((method) => (
                                  <label
                                    key={method}
                                    data-testid={`checkbox-payment-${method.toLowerCase().replace(/\s/g, "-")}`}
                                    className={`flex items-center gap-2 rounded-md border p-3 cursor-pointer transition-colors ${
                                      selected.includes(method)
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-white/10 bg-white/5 text-muted-foreground"
                                    }`}
                                  >
                                    <Checkbox
                                      checked={selected.includes(method)}
                                      onCheckedChange={() => toggle(method)}
                                    />
                                    <span className="text-sm">{method}</span>
                                  </label>
                                ))}
                              </div>
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />
                    </>
                  )}

                  {/* STEP 5: MARKET */}
                  {step === 5 && (
                    <>
                      {renderInput("productsToSell", "What products do you plan to sell?", "Describe your inventory")}

                      <FormField
                        control={form.control}
                        name="priceRange"
                        render={({ field }) => {
                          const selected = field.value ? field.value.split(", ").filter(Boolean) : [];
                          const toggle = (range: string) => {
                            const updated = selected.includes(range)
                              ? selected.filter((r) => r !== range)
                              : [...selected, range];
                            field.onChange(updated.join(", "));
                          };
                          const priceOptions = ["Under $10", "$10 - $25", "$25 - $50", "$50 - $100", "$100 - $250", "$250+"];
                          return (
                            <FormItem>
                              <FormLabel>Price Range (select all that apply)</FormLabel>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                                {priceOptions.map((range) => (
                                  <label
                                    key={range}
                                    data-testid={`checkbox-price-${range.toLowerCase().replace(/[\s$+]/g, "-")}`}
                                    className={`flex items-center gap-2 rounded-md border p-3 cursor-pointer transition-colors ${
                                      selected.includes(range)
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-white/10 bg-white/5 text-muted-foreground"
                                    }`}
                                  >
                                    <Checkbox
                                      checked={selected.includes(range)}
                                      onCheckedChange={() => toggle(range)}
                                    />
                                    <span className="text-sm">{range}</span>
                                  </label>
                                ))}
                              </div>
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                      <FormField
                        control={form.control}
                        name="marketAvailability"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Are you available to participate in the market event?</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-market-availability" className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select availability" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Yes</SelectItem>
                                <SelectItem value="No">No</SelectItem>
                                <SelectItem value="Depends on date">Depends on date</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="hasSoldBefore"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-white/10 p-4 mt-4">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Market Experience</FormLabel>
                              <FormDescription>
                                I have sold at a pop-up market before.
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {/* STEP 6: VISION & SUBMIT */}
                  {step === 6 && (
                    <>
                      <FormField
                        control={form.control}
                        name="goals"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Primary Goal for this Program</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="What do you hope to achieve?" 
                                className="bg-white/5 border-white/10 min-h-[100px]" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="successVision"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vision of Success</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Where do you see your business in 2 years?" 
                                className="bg-white/5 border-white/10 min-h-[100px]" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="communicationPref"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Preferred Communication</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10">
                                  <SelectValue placeholder="Select option" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Email">Email</SelectItem>
                                <SelectItem value="Text">Text Message</SelectItem>
                                <SelectItem value="Phone">Phone Call</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {renderInput("accommodations", "Any Accommodations or Special Needs?", "Let us know how we can support you")}

                      <FormField
                        control={form.control}
                        name="willingToAttend"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-4">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="text-white">Attendance Commitment</FormLabel>
                              <FormDescription>
                                I understand that regular attendance (80%+) is required to graduate.
                              </FormDescription>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="consentUpdates"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-4">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="text-white">Consent to Updates</FormLabel>
                              <FormDescription>
                                I consent to receive program updates and communications.
                              </FormDescription>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* NAV BUTTONS */}
              <div className="flex justify-between pt-6 border-t border-white/10">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={prevStep}
                  disabled={step === 1 || isPending}
                  className="text-muted-foreground hover:text-white"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" /> Back
                </Button>

                {step < STEPS.length ? (
                  <Button type="button" onClick={nextStep} className="bg-white text-black hover:bg-white/90">
                    Next Step <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isPending} data-testid="button-submit-application" className="bg-primary text-black font-bold px-8">
                    {isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...
                      </>
                    ) : (
                      "Submit & Pay $25 Application Fee"
                    )}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
