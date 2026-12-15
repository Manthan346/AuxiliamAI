"use client"

import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowRight, BookOpenCheck, CircleHelp, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useIsMobile } from "@/hooks/use-mobile"

import { PrepType, prepSchema } from "@/lib/zod/prep-validation"
import { createInterviewSession, getInterviewOptions } from "@/api"





export function PrepForm() {
  const isMobile = useIsMobile()
  type rolesType = {
    id: string,
    role: string
  }
  type experienceType = {
    id: string,
    experience: string,

  }
  type numberOfQuestionsType = {
    id?: string,
    numberOfQuestion?: string,
    NumberOfQuestion?: string,
  } 

  const [experience, setExperience] = useState<  experienceType[]>([])
const [roles, setRoles] = useState<  rolesType[] >([])
const [numberOfQuestions, setNumberOfQuestions] = useState<numberOfQuestionsType[]>([])

const fetchInterviewOptions = async () => {
   const res = await getInterviewOptions()
   const responseData = res?.data?.data ?? {}

   setExperience(responseData.experiences ?? [])
   setRoles(responseData.roles ?? [])
   setNumberOfQuestions(responseData.questions ?? [])
}

useEffect(() => {
  fetchInterviewOptions()
}, [])


  const router = useRouter()
  const [isSubmittingForm, setIsSubmittingForm] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<PrepType>({
    
    // cast to any to avoid zod version incompatibility between packages
    resolver: zodResolver(prepSchema as any),
    defaultValues: {
      candidateName: "",
      experienceId: "",
      roleId: "",
      numberOfQuestionId: "",
    },
  })

  const onSubmit = async (data: PrepType) => {
    setIsSubmittingForm(true)
    const response = await createInterviewSession(data)
    const interviewId = response.data.data.sessionDetail.id
    console.log("Form Submitted:", data)
    setIsSubmittingForm(false)
    reset()
    router.push(`/call?interviewId=${encodeURIComponent(interviewId)}`)
  }

  return (
    <div className="flex min-h-[80vh] w-full items-center justify-center p-4 py-12 md:p-8 md:py-20">
      {/* Explicit theme styling for the card container */}
      <div className="w-full max-w-2xl rounded-[2rem] border bg-card p-8 shadow-2xl md:p-12">
        
        {/* Header Section */}
        <div className="mb-10 flex flex-col items-center space-y-4 text-center">
        
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
            Enter your details
          </h1>
          
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/15"
              >
                <CircleHelp className="size-4 shrink-0" aria-hidden="true" />
                Please click here to learn how the interview works
              </button>
            </SheetTrigger>
            <SheetContent
              side={isMobile ? "bottom" : "right"}
              className="max-h-[90vh] overflow-y-auto data-[side=right]:inset-y-0 data-[side=right]:top-0 data-[side=right]:bottom-0 data-[side=right]:h-svh data-[side=right]:max-h-none sm:max-w-xl"
            >
              <SheetHeader className="border-b border-border px-6 py-5">
                <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BookOpenCheck className="size-5" aria-hidden="true" />
                </div>
                <SheetTitle className="text-xl">Interview guide</SheetTitle>
                <SheetDescription>
                  Follow these steps to complete your AI interview and receive feedback.
                </SheetDescription>
              </SheetHeader>

              <ol className="space-y-5 px-6 py-5 text-left">
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">1</span>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Fill in all your details: your name, years of experience, target role, and number of questions.
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">2</span>
                  <p className="text-sm leading-6 text-muted-foreground">
                    If you encounter an error during the interview, refresh the page and try again.
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">3</span>
                  <p className="text-sm leading-6 text-muted-foreground">
                    If you end the call yourself, the interview is cancelled and you will not receive AI feedback. Complete the full interview to receive your feedback.
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">4</span>
                  <p className="text-sm leading-6 text-muted-foreground">
                    If you need to stop early but still want feedback, tell the AI, &quot;Please cancel the interview,&quot; and let it finish the session. Do not end the call yourself.
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">5</span>
                  <p className="text-sm leading-6 text-muted-foreground">
                    If you have any issues,{" "}
                    <Link
                      href="/contact"
                      className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                    >
                      contact us
                    </Link>{" "}
                    and we&apos;ll be happy to help.
                  </p>
                </li>
              </ol>
            </SheetContent>
          </Sheet>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Full Name
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Johnathan Doe"
                  className="h-14 rounded-2xl border border-input bg-background/10 text-base text-foreground shadow-sm transition-all focus:border-transparent focus:bg-background/20  dark:bg-background/20 pr-12"
                  {...register("candidateName")}
                />
                <User className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              </div>
              {errors.candidateName && (
                <p className="text-sm text-red-500">{errors.candidateName.message}</p>
              )}
            </div>

            {/* Years of Experience */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Years of Experience
              </label>
              <Controller
                control={control}
                name="experienceId"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger className="h-14 p-7 w-full rounded-2xl border border-input bg-background/10 text-base text-foreground shadow-sm transition-all focus:border-transparent focus:bg-background/20  dark:bg-background/20">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent  className="w-full rounded-2xl  border-input bg-card">
                      <SelectGroup>
                      <SelectLabel className="ml-5">Experience</SelectLabel>
                      {experience?.map((exp) => (
                        <SelectItem key={exp.id} value={exp.id} className="cursor-pointer rounded-2xl sm:ml-5 text-foreground focus:bg-accent focus:text-accent-foreground">
                          {exp.experience}
                        </SelectItem>
                      ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.experienceId && (
                <p className="text-sm text-red-500">{errors.experienceId.message}</p>
              )}
            </div>
          </div>

          {/* Target Role */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Target Role
            </label>
            <Controller
              control={control}
              name="roleId"
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger className="h-14 w-full rounded-2xl border p-7 border-input bg-background/10 text-base text-foreground shadow-sm transition-all focus:border-transparent focus:bg-background/20  dark:bg-background/20">
                    <SelectValue placeholder="e.g. Senior Product Designer" />
                  </SelectTrigger>
                 
                  <SelectContent  className="w-full rounded-2xl border-input  bg-card ">
                     <SelectGroup>
                      <SelectLabel className="ml-5">Roles</SelectLabel>
                    {roles?.map((role) => (
                      <SelectItem key={role.id} value={role.id} className="cursor-pointer rounded-2xl ml-5 text-foreground focus:bg-accent focus:text-accent-foreground">
                        {(role.role)}
                        
                      </SelectItem>
                    ))}
                    
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.roleId && (
              <p className="text-sm text-red-500">{errors.roleId.message}</p>
            )}
          </div>

          {/* Number of Questions */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Number of Questions
            </label>
            <Controller
              control={control}
              name="numberOfQuestionId"
              render={({ field }) => (
                <Select
                  onValueChange={(value) => field.onChange((value))}
                  defaultValue={(field.value)}
                >
                  <SelectTrigger className="h-14 w-full rounded-2xl border p-7 border-input bg-background/10 text-base text-foreground shadow-sm transition-all focus:border-transparent focus:bg-background/20 dark:bg-background/20">
                    <SelectValue placeholder="Select number of questions" />
                  </SelectTrigger>
                  <SelectContent className="w-full rounded-2xl border-input bg-card">
                    <SelectGroup>
                      <SelectLabel className="ml-5">Question Count</SelectLabel>
                      {numberOfQuestions?.map((count, index) => {
                      

                        return (
                          <SelectItem
                            key={count.id}
                            value={count.id!}
                            className="cursor-pointer rounded-2xl ml-5 text-foreground focus:bg-accent focus:text-accent-foreground"
                          >
                            {count.NumberOfQuestion ?? "—"}
                          </SelectItem>
                        )
                      })}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.numberOfQuestionId && (
              <p className="text-sm text-red-500">{errors.numberOfQuestionId.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <Button
              type="submit"
              disabled={isSubmittingForm}
              className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98]"
            >
              {isSubmittingForm ? "Initializing..." : "Launch AI Interview"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
          
        
        </form>
      </div>
    </div>
  )
}
