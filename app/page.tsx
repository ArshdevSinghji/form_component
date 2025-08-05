"use client";

import React from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Switch,
  TextField,
  Typography,
  Chip,
  Divider,
  Alert,
} from "@mui/material";
import {
  useForm,
  Controller,
  useFieldArray,
  SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// ===========================================
// 📋 COMPLETE VALIDATION SCHEMA
// ===========================================
// Copy any validation rule from here to use in other forms

const schema = z
  .object({
    // 👤 PERSONAL INFO - Search Keywords: name, personal, user, profile
    fullName: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name too long")
      .regex(/^[a-zA-Z\s]+$/, "Only letters and spaces allowed"),

    firstName: z.string().min(1, "First name required").optional(),
    lastName: z.string().min(1, "Last name required").optional(),
    displayName: z.string().min(2, "Display name required").optional(),

    // 📧 CONTACT INFO - Search Keywords: email, contact, communication
    email: z
      .string()
      .email("Invalid email format")
      .toLowerCase()
      .refine((email) => !email.includes("+"), "Email with + not allowed"),

    secondaryEmail: z
      .string()
      .email("Invalid email")
      .optional()
      .or(z.literal("")),

    phone: z
      .string()
      .regex(/^\d{10}$/, "Phone must be exactly 10 digits")
      .transform((val) => val.replace(/\D/g, "")), // Remove non-digits

    alternatePhone: z
      .string()
      .regex(/^\d{10}$/, "Invalid phone")
      .optional()
      .or(z.literal("")),

    website: z
      .string()
      .url("Must be valid URL")
      .optional()
      .or(z.literal(""))
      .refine((url) => !url || url.startsWith("https://"), "Must use HTTPS"),

    // 🔐 SECURITY - Search Keywords: password, security, auth, login
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/(?=.*[a-z])/, "Must contain lowercase letter")
      .regex(/(?=.*[A-Z])/, "Must contain uppercase letter")
      .regex(/(?=.*\d)/, "Must contain number")
      .regex(/(?=.*[@$!%*?&])/, "Must contain special character"),

    confirmPassword: z.string(),

    // 🔢 NUMERIC FIELDS - Search Keywords: age, number, quantity, amount
    age: z
      .number()
      .min(13, "Must be at least 13 years old")
      .max(120, "Invalid age")
      .int("Age must be whole number"),

    salary: z
      .number()
      .min(0, "Salary cannot be negative")
      .max(10000000, "Salary too high"),

    experience: z.number().min(0).max(50),
    rating: z.number().min(1).max(5),

    // 📅 DATE FIELDS - Search Keywords: date, time, schedule, calendar
    birthDate: z
      .string()
      .min(1, "Birth date required")
      .refine((date) => {
        const birthYear = new Date(date).getFullYear();
        const currentYear = new Date().getFullYear();
        return currentYear - birthYear >= 13;
      }, "Must be at least 13 years old"),

    startTime: z
      .string()
      .min(1, "Start time required")
      .refine(
        (val) => {
          const selected = new Date(val);
          const now = new Date();
          return selected >= now;
        },
        {
          message: "Start date cannot be in the past",
        }
      ),
    endTime: z
      .string()
      .min(1, "End time required")
      .refine(
        (val) => {
          const selected = new Date(val);
          const now = new Date();
          return selected >= now;
        },
        {
          message: "End date cannot be in the past",
        }
      ),

    appointmentDate: z.string().optional(),
    reminderDate: z.string().optional(),

    // 🏠 ADDRESS - Search Keywords: address, location, postal, zip
    address: z.object({
      street: z.string().min(5, "Street address too short"),
      apartment: z.string().optional(),
      city: z.string().min(2, "City required"),
      state: z.string().min(2, "State required"),
      zip: z.string().regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format"),
      country: z.string().default("USA"),
    }),

    // 🎯 SELECTION FIELDS - Search Keywords: select, choice, option, dropdown
    gender: z
      .enum(["male", "female", "other", "prefer-not-to-say"], {
        message: "Please select a gender",
      })
      .default("prefer-not-to-say"),

    country: z.string().min(1, "Country required"),
    language: z.string().min(1, "Language required"),
    currency: z.string().default("USD"),
    timezone: z.string().default("UTC"),

    // ☑️ CHECKBOX ARRAYS - Search Keywords: hobbies, interests, skills, tags
    hobbies: z
      .array(z.string())
      .min(1, "Select at least one hobby")
      .max(5, "Maximum 5 hobbies allowed"),

    interests: z.array(z.string()).optional(),
    permissions: z.array(z.string()).default([]),

    // 🏷️ TAGS & LABELS - Search Keywords: tags, keywords, labels
    tags: z
      .array(z.string().min(1, "Tag cannot be empty"))
      .min(1, "At least one tag required")
      .max(10, "Maximum 10 tags allowed"),

    // 💼 SKILLS ARRAY - Search Keywords: skills, abilities, competencies
    skills: z
      .array(
        z.object({
          name: z.string().min(1, "Skill name required"),
          level: z.enum(["beginner", "intermediate", "advanced", "expert"]),
          yearsOfExperience: z.number().min(0).max(50).optional(),
        })
      )
      .min(1, "At least one skill required"),

    // 🎨 UI CONTROLS - Search Keywords: color, theme, appearance
    color: z.string().regex(/^#[0-9A-F]{6}$/i, "Invalid color format"),
    theme: z.enum(["light", "dark", "auto"]).default("light"),

    // 📄 TEXT FIELDS - Search Keywords: description, notes, comments, bio
    bio: z.string().max(500, "Bio too long").optional(),

    notes: z.string().max(1000, "Notes too long").optional(),

    description: z.string().max(2000, "Description too long").optional(),

    // 📁 FILE UPLOAD - Search Keywords: file, upload, attachment, document
    profilePicture: z.any().optional(),
    resume: z.any().optional(),
    documents: z.array(z.any()).optional(),

    // 🔘 RADIO BUTTONS - Search Keywords: mode, type, category, status
    mode: z.enum(["online", "offline", "hybrid"], {
      message: "Please select a mode",
    }),

    accountType: z
      .enum(["personal", "business", "enterprise"])
      .default("personal"),
    priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),

    // 🔄 TOGGLES & SWITCHES - Search Keywords: enable, disable, toggle, switch
    isVerified: z.boolean().default(false),
    isActive: z.boolean().default(true),
    notifications: z.boolean().default(true),
    emailNotifications: z.boolean().default(true),
    smsNotifications: z.boolean().default(false),
    marketing: z.boolean().default(false),

    // 📊 RANGE/SLIDER - Search Keywords: range, slider, scale, rating
    range: z.number().min(0).max(100).default(50),
    satisfaction: z.number().min(1).max(10).default(5),
    budget: z.number().min(100).max(100000).default(1000),

    // 📱 SOCIAL MEDIA - Search Keywords: social, linkedin, twitter, github
    linkedin: z.string().url().optional().or(z.literal("")),
    twitter: z.string().optional(),
    github: z.string().optional(),

    // 🏢 COMPANY INFO - Search Keywords: company, organization, business
    company: z.string().optional(),
    jobTitle: z.string().optional(),
    department: z.string().optional(),

    // 🎓 EDUCATION - Search Keywords: education, degree, school, university
    education: z
      .array(
        z.object({
          degree: z.string().min(1, "Degree required"),
          institution: z.string().min(1, "Institution required"),
          year: z.number().min(1950).max(2030),
          gpa: z.number().min(0).max(4).optional(),
        })
      )
      .optional(),
  })
  // 🔍 CROSS-FIELD VALIDATIONS - Search Keywords: validation, rules, constraints
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);
      return end >= start;
    },
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  )
  .refine((data) => new Date(data.birthDate) < new Date(), {
    message: "Birth date cannot be in the future",
    path: ["birthDate"],
  })
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        return data.startTime < data.endTime;
      }
      return true;
    },
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );

// 📝 TYPE INFERENCE - Use this type in other components
type UniversalFormType = z.infer<typeof schema>;

// ===========================================
// 🎯 MAIN COMPONENT
// ===========================================
export default function UniversalForm() {
  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
    getValues,
  } = useForm<UniversalFormType>({
    resolver: zodResolver(schema),
    mode: "onChange",
  });

  // 🔧 FIELD ARRAYS - Search Keywords: dynamic, array, list, multiple
  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill,
  } = useFieldArray({ control, name: "skills" });

  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
  } = useFieldArray({ control, name: "tags" });

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({ control, name: "education" });

  // 📤 FORM SUBMISSION
  const onSubmit: SubmitHandler<UniversalFormType> = (data) => {
    console.log("🚀 Form Data:", data);
    // Add your submission logic here
    alert("Form submitted successfully! Check console for data.");
  };

  // 🔄 FORM RESET
  const handleReset = () => {
    reset();
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        p: 4,
        maxWidth: 1000,
        margin: "0 auto",
        backgroundColor: "background.paper",
        borderRadius: 2,
        boxShadow: 3,
      }}
    >
      <Typography variant="h4" gutterBottom color="primary">
        🌟 Universal Form Component
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        This is a comprehensive form with all possible field types. Copy any
        section you need for your other forms!
      </Alert>

      {/* ===========================================
          👤 PERSONAL INFORMATION SECTION
          Copy this section for: user registration, profile forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        👤 Personal Information
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 2,
        }}
      >
        {/* 📝 FULL NAME FIELD - Most commonly used field */}
        <TextField
          {...register("fullName")}
          label="Full Name *"
          fullWidth
          margin="normal"
          error={!!errors.fullName}
          helperText={errors.fullName?.message}
          placeholder="Enter your full name"
        />

        {/* 📧 EMAIL FIELD - Essential for most forms */}
        <TextField
          {...register("email")}
          label="Email Address *"
          type="email"
          fullWidth
          margin="normal"
          error={!!errors.email}
          helperText={errors.email?.message}
          placeholder="your.email@example.com"
        />

        {/* 📱 PHONE FIELD - Common contact field */}
        <TextField
          {...register("phone")}
          label="Phone Number *"
          fullWidth
          margin="normal"
          error={!!errors.phone}
          helperText={errors.phone?.message}
          placeholder="1234567890"
          inputProps={{ maxLength: 10 }}
        />

        {/* 🔢 AGE FIELD - Numeric input example */}
        <TextField
          {...register("age", { valueAsNumber: true })}
          label="Age *"
          type="number"
          fullWidth
          margin="normal"
          error={!!errors.age}
          helperText={errors.age?.message}
          inputProps={{ min: 13, max: 120 }}
        />
      </Box>

      {/* ===========================================
          🔐 SECURITY SECTION
          Copy this for: registration, password change forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🔐 Security
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
        <TextField
          {...register("password")}
          label="Password *"
          type="password"
          fullWidth
          margin="normal"
          error={!!errors.password}
          helperText={errors.password?.message}
        />

        <TextField
          {...register("confirmPassword")}
          label="Confirm Password *"
          type="password"
          fullWidth
          margin="normal"
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword?.message}
        />
      </Box>

      {/* ===========================================
          📅 DATE & TIME SECTION
          Copy this for: scheduling, booking, event forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📅 Dates & Times
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 2,
        }}
      >
        <TextField
          {...register("birthDate")}
          label="Birth Date *"
          type="date"
          fullWidth
          margin="normal"
          error={!!errors.birthDate}
          helperText={errors.birthDate?.message}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          type="datetime-local"
          label="Start Time"
          {...register("startTime")}
          error={!!errors.startTime}
          helperText={errors.startTime?.message}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
        <TextField
          type="datetime-local"
          label="End Time"
          {...register("endTime")}
          error={!!errors.endTime}
          helperText={errors.endTime?.message}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
      </Box>

      {/* ===========================================
          🏠 ADDRESS SECTION
          Copy this for: shipping, billing, contact forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🏠 Address Information
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: "grid", gap: 2 }}>
        <TextField
          {...register("address.street")}
          label="Street Address *"
          fullWidth
          margin="normal"
          error={!!errors.address?.street}
          helperText={errors.address?.street?.message}
        />

        <Box
          sx={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 2 }}
        >
          <TextField
            {...register("address.city")}
            label="City *"
            fullWidth
            margin="normal"
            error={!!errors.address?.city}
            helperText={errors.address?.city?.message}
          />

          <TextField
            {...register("address.state")}
            label="State *"
            fullWidth
            margin="normal"
            error={!!errors.address?.state}
            helperText={errors.address?.state?.message}
          />

          <TextField
            {...register("address.zip")}
            label="ZIP Code *"
            fullWidth
            margin="normal"
            error={!!errors.address?.zip}
            helperText={errors.address?.zip?.message}
            placeholder="12345"
          />
        </Box>
      </Box>

      {/* ===========================================
          🎯 SELECTION FIELDS SECTION
          Copy this for: preferences, categories, filters
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🎯 Selection Fields
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 2,
        }}
      >
        {/* DROPDOWN SELECT */}
        <Controller
          control={control}
          name="gender"
          render={({ field }) => (
            <FormControl fullWidth margin="normal" error={!!errors.gender}>
              <InputLabel>Gender *</InputLabel>
              <Select {...field} label="Gender *">
                <MenuItem value="male">Male</MenuItem>
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="other">Other</MenuItem>
                <MenuItem value="prefer-not-to-say">Prefer not to say</MenuItem>
              </Select>
              {errors.gender && (
                <Typography variant="caption" color="error">
                  {errors.gender.message}
                </Typography>
              )}
            </FormControl>
          )}
        />

        {/* COUNTRY SELECT */}
        <Controller
          control={control}
          name="country"
          render={({ field }) => (
            <FormControl fullWidth margin="normal">
              <InputLabel>Country *</InputLabel>
              <Select {...field} label="Country *">
                <MenuItem value="USA">United States</MenuItem>
                <MenuItem value="CAN">Canada</MenuItem>
                <MenuItem value="UK">United Kingdom</MenuItem>
                <MenuItem value="IND">India</MenuItem>
                <MenuItem value="AUS">Australia</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      </Box>

      {/* ===========================================
          ☑️ CHECKBOX ARRAYS SECTION
          Copy this for: multi-select options, preferences
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        ☑️ Multiple Choice Options
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <FormControl
        component="fieldset"
        margin="normal"
        error={!!errors.hobbies}
      >
        <FormLabel component="legend">
          Hobbies * (Select at least 1, max 5)
        </FormLabel>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
          {[
            "Reading",
            "Coding",
            "Music",
            "Sports",
            "Travel",
            "Gaming",
            "Photography",
            "Cooking",
          ].map((hobby) => (
            <FormControlLabel
              key={hobby}
              control={
                <Checkbox
                  {...register("hobbies")}
                  value={hobby}
                  disabled={
                    watch("hobbies")?.length >= 5 &&
                    !watch("hobbies")?.includes(hobby)
                  }
                />
              }
              label={hobby}
            />
          ))}
        </Box>
        {errors.hobbies && (
          <Typography variant="caption" color="error">
            {errors.hobbies.message}
          </Typography>
        )}
      </FormControl>

      {/* ===========================================
          🏷️ DYNAMIC TAGS SECTION
          Copy this for: keywords, labels, categories
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🏷️ Dynamic Tags
      </Typography>
      <Divider sx={{ mb: 3 }} />

      {tagFields.map((field, index) => (
        <Box
          key={field.id}
          sx={{ display: "flex", gap: 2, mb: 2, alignItems: "flex-start" }}
        >
          <TextField
            {...register(`tags.${index}`)}
            label={`Tag #${index + 1}`}
            fullWidth
            error={!!errors.tags?.[index]}
            helperText={errors.tags?.[index]?.message}
          />
          {tagFields.length > 1 && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => removeTag(index)}
              sx={{ mt: 1 }}
            >
              Remove
            </Button>
          )}
        </Box>
      ))}

      <Button
        variant="outlined"
        onClick={() => appendTag("")}
        disabled={tagFields.length >= 10}
        sx={{ mb: 2 }}
      >
        + Add Tag ({tagFields.length}/10)
      </Button>

      {/* ===========================================
          💼 SKILLS ARRAY SECTION
          Copy this for: competencies, qualifications
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        💼 Skills & Experience
      </Typography>
      <Divider sx={{ mb: 3 }} />

      {skillFields.map((field, index) => (
        <Box
          key={field.id}
          sx={{ display: "flex", gap: 2, mb: 2, alignItems: "flex-start" }}
        >
          <TextField
            {...register(`skills.${index}.name`)}
            label="Skill Name *"
            sx={{ flex: 2 }}
            error={!!errors.skills?.[index]?.name}
            helperText={errors.skills?.[index]?.name?.message}
          />

          <Controller
            name={`skills.${index}.level`}
            control={control}
            render={({ field }) => (
              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Level</InputLabel>
                <Select {...field} label="Level">
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                  <MenuItem value="expert">Expert</MenuItem>
                </Select>
              </FormControl>
            )}
          />

          {skillFields.length > 1 && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => removeSkill(index)}
              sx={{ mt: 1 }}
            >
              Remove
            </Button>
          )}
        </Box>
      ))}

      <Button
        variant="outlined"
        onClick={() => appendSkill({ name: "", level: "beginner" })}
        sx={{ mb: 2 }}
      >
        + Add Skill
      </Button>

      {/* ===========================================
          🔘 RADIO BUTTONS SECTION
          Copy this for: single choice options
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🔘 Single Choice Options
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Controller
        name="mode"
        control={control}
        render={({ field }) => (
          <FormControl component="fieldset" margin="normal">
            <FormLabel component="legend">Working Mode *</FormLabel>
            <RadioGroup row {...field}>
              <FormControlLabel
                value="online"
                control={<Radio />}
                label="🌐 Online"
              />
              <FormControlLabel
                value="offline"
                control={<Radio />}
                label="🏢 Offline"
              />
              <FormControlLabel
                value="hybrid"
                control={<Radio />}
                label="🔄 Hybrid"
              />
            </RadioGroup>
          </FormControl>
        )}
      />

      {/* ===========================================
          🔄 TOGGLES & SWITCHES SECTION
          Copy this for: settings, preferences, permissions
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🔄 Toggle Options
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 2,
        }}
      >
        <Controller
          name="isVerified"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Checkbox {...field} checked={field.value} />}
              label="✅ Account Verified"
            />
          )}
        />

        <Controller
          name="notifications"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Switch {...field} checked={field.value} />}
              label="🔔 Enable Notifications"
            />
          )}
        />

        <Controller
          name="emailNotifications"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Switch {...field} checked={field.value} />}
              label="📧 Email Notifications"
            />
          )}
        />

        <Controller
          name="marketing"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Switch {...field} checked={field.value} />}
              label="📢 Marketing Emails"
            />
          )}
        />
      </Box>

      {/* ===========================================
          📊 SLIDERS & RANGES SECTION
          Copy this for: ratings, preferences, quantities
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📊 Range Controls
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box sx={{ mb: 3 }}>
        <Typography gutterBottom>
          Experience Level: {watch("range")}%
        </Typography>
        <Controller
          name="range"
          control={control}
          render={({ field }) => (
            <Slider
              {...field}
              min={0}
              max={100}
              step={10}
              valueLabelDisplay="auto"
              marks={[
                { value: 0, label: "Beginner" },
                { value: 50, label: "Intermediate" },
                { value: 100, label: "Expert" },
              ]}
            />
          )}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography gutterBottom>
          Satisfaction: {watch("satisfaction")}/10
        </Typography>
        <Controller
          name="satisfaction"
          control={control}
          render={({ field }) => (
            <Slider
              {...field}
              min={1}
              max={10}
              step={1}
              valueLabelDisplay="auto"
              color="secondary"
            />
          )}
        />
      </Box>

      {/* ===========================================
          🎨 UI CONTROLS SECTION
          Copy this for: theming, appearance settings
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🎨 Appearance
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 2,
        }}
      >
        <TextField
          {...register("color")}
          label="Favorite Color"
          type="color"
          fullWidth
          margin="normal"
          error={!!errors.color}
          helperText={errors.color?.message}
          InputLabelProps={{ shrink: true }}
        />

        <Controller
          control={control}
          name="theme"
          render={({ field }) => (
            <FormControl fullWidth margin="normal">
              <InputLabel>Theme Preference</InputLabel>
              <Select {...field} label="Theme Preference">
                <MenuItem value="light">☀️ Light</MenuItem>
                <MenuItem value="dark">🌙 Dark</MenuItem>
                <MenuItem value="auto">⚡ Auto</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      </Box>

      {/* ===========================================
          📄 TEXT AREAS SECTION
          Copy this for: descriptions, comments, feedback
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📄 Text Areas
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <TextField
        {...register("bio")}
        label="Bio / About Yourself (Max 500 chars)"
        multiline
        rows={3}
        fullWidth
        margin="normal"
        error={!!errors.bio}
        helperText={`${errors.bio?.message || ""} ${
          watch("bio")?.length || 0
        }/500`}
        placeholder="Tell us about yourself..."
      />

      <TextField
        {...register("notes")}
        label="Additional Notes (Max 1000 chars)"
        multiline
        rows={4}
        fullWidth
        margin="normal"
        error={!!errors.notes}
        helperText={`${errors.notes?.message || ""} ${
          watch("notes")?.length || 0
        }/1000`}
        placeholder="Any additional information..."
      />

      {/* ===========================================
          📁 FILE UPLOAD SECTION
          Copy this for: documents, images, attachments
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📁 File Uploads
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
        <TextField
          {...register("profilePicture")}
          label="Profile Picture"
          type="file"
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
          inputProps={{
            accept: ".jpg,.jpeg,.png,.gif",
            multiple: false,
          }}
        />

        <TextField
          {...register("resume")}
          label="Resume/CV"
          type="file"
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
          inputProps={{
            accept: ".pdf,.doc,.docx",
            multiple: false,
          }}
        />
      </Box>

      {/* ===========================================
          💰 FINANCIAL SECTION
          Copy this for: pricing, salary, budget forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        💰 Financial Information
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 2,
        }}
      >
        <TextField
          {...register("salary", { valueAsNumber: true })}
          label="Expected Salary ($)"
          type="number"
          fullWidth
          margin="normal"
          error={!!errors.salary}
          helperText={errors.salary?.message}
          inputProps={{ min: 0, step: 1000 }}
        />

        <Box sx={{ mt: 2 }}>
          <Typography gutterBottom>
            Budget Range: ${watch("budget")?.toLocaleString()}
          </Typography>
          <Controller
            name="budget"
            control={control}
            render={({ field }) => (
              <Slider
                {...field}
                min={100}
                max={100000}
                step={500}
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => `${value.toLocaleString()}`}
                scale={(x) => x}
              />
            )}
          />
        </Box>
      </Box>

      {/* ===========================================
          📱 SOCIAL MEDIA SECTION
          Copy this for: social profiles, contact links
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📱 Social Media & Links
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 2,
        }}
      >
        <TextField
          {...register("website")}
          label="Personal Website"
          fullWidth
          margin="normal"
          error={!!errors.website}
          helperText={errors.website?.message}
          placeholder="https://yourwebsite.com"
        />

        <TextField
          {...register("linkedin")}
          label="LinkedIn Profile"
          fullWidth
          margin="normal"
          placeholder="https://linkedin.com/in/yourprofile"
        />

        <TextField
          {...register("github")}
          label="GitHub Username"
          fullWidth
          margin="normal"
          placeholder="yourusername"
        />

        <TextField
          {...register("twitter")}
          label="Twitter Handle"
          fullWidth
          margin="normal"
          placeholder="@yourusername"
        />
      </Box>

      {/* ===========================================
          🏢 PROFESSIONAL SECTION
          Copy this for: job applications, business forms
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🏢 Professional Information
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 2,
        }}
      >
        <TextField
          {...register("company")}
          label="Company Name"
          fullWidth
          margin="normal"
          placeholder="Your Company"
        />

        <TextField
          {...register("jobTitle")}
          label="Job Title"
          fullWidth
          margin="normal"
          placeholder="Your Position"
        />

        <TextField
          {...register("department")}
          label="Department"
          fullWidth
          margin="normal"
          placeholder="Your Department"
        />

        <Controller
          control={control}
          name="accountType"
          render={({ field }) => (
            <FormControl fullWidth margin="normal">
              <InputLabel>Account Type</InputLabel>
              <Select {...field} label="Account Type">
                <MenuItem value="personal">👤 Personal</MenuItem>
                <MenuItem value="business">🏢 Business</MenuItem>
                <MenuItem value="enterprise">🏛️ Enterprise</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      </Box>

      {/* ===========================================
          🎓 EDUCATION SECTION (Dynamic Array)
          Copy this for: academic background, certifications
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🎓 Education Background
      </Typography>
      <Divider sx={{ mb: 3 }} />

      {educationFields.map((field, index) => (
        <Box
          key={field.id}
          sx={{ mb: 3, p: 2, border: "1px solid #ddd", borderRadius: 1 }}
        >
          <Typography variant="h6" gutterBottom>
            Education #{index + 1}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "2fr 2fr 1fr",
              gap: 2,
              mb: 2,
            }}
          >
            <TextField
              {...register(`education.${index}.degree`)}
              label="Degree *"
              fullWidth
              error={!!errors.education?.[index]?.degree}
              helperText={errors.education?.[index]?.degree?.message}
            />

            <TextField
              {...register(`education.${index}.institution`)}
              label="Institution *"
              fullWidth
              error={!!errors.education?.[index]?.institution}
              helperText={errors.education?.[index]?.institution?.message}
            />

            <TextField
              {...register(`education.${index}.year`, { valueAsNumber: true })}
              label="Year"
              type="number"
              fullWidth
              inputProps={{ min: 1950, max: 2030 }}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <TextField
              {...register(`education.${index}.gpa`, { valueAsNumber: true })}
              label="GPA (Optional)"
              type="number"
              inputProps={{ min: 0, max: 4, step: 0.1 }}
              sx={{ width: 150 }}
            />

            {educationFields.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => removeEducation(index)}
              >
                Remove Education
              </Button>
            )}
          </Box>
        </Box>
      ))}

      <Button
        variant="outlined"
        onClick={() =>
          appendEducation({
            degree: "",
            institution: "",
            year: new Date().getFullYear(),
          })
        }
        sx={{ mb: 3 }}
      >
        + Add Education
      </Button>

      {/* ===========================================
          🎯 PRIORITY & STATUS SECTION
          Copy this for: task management, priority settings
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        🎯 Priority & Status
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Controller
        control={control}
        name="priority"
        render={({ field }) => (
          <FormControl fullWidth margin="normal">
            <InputLabel>Priority Level</InputLabel>
            <Select {...field} label="Priority Level">
              <MenuItem value="low">🟢 Low Priority</MenuItem>
              <MenuItem value="medium">🟡 Medium Priority</MenuItem>
              <MenuItem value="high">🟠 High Priority</MenuItem>
              <MenuItem value="urgent">🔴 Urgent</MenuItem>
            </Select>
          </FormControl>
        )}
      />

      {/* ===========================================
          📊 SUMMARY SECTION
          Shows current form state for debugging
          =========================================== */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        📊 Form Status
      </Typography>
      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <Chip
          label={`Form ${isDirty ? "Modified" : "Clean"}`}
          color={isDirty ? "warning" : "success"}
        />
        <Chip
          label={`${Object.keys(errors).length} Errors`}
          color={Object.keys(errors).length > 0 ? "error" : "success"}
        />
        <Chip
          label={`Hobbies: ${watch("hobbies")?.length || 0}/5`}
          color="info"
        />
        <Chip label={`Skills: ${skillFields.length}`} color="info" />
        <Chip label={`Tags: ${tagFields.length}/10`} color="info" />
      </Box>

      {/* ===========================================
          🚀 FORM ACTIONS
          Submit, Reset, and Debug buttons
          =========================================== */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mt: 4,
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting}
            sx={{ minWidth: 120 }}
          >
            {isSubmitting ? "Submitting..." : "🚀 Submit Form"}
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={handleReset}
            disabled={!isDirty}
          >
            🔄 Reset Form
          </Button>
        </Box>

        <Button
          variant="text"
          onClick={() => console.log("Current Form Values:", getValues())}
        >
          🐛 Debug Form Data
        </Button>
      </Box>

      {/* ===========================================
          📝 USAGE INSTRUCTIONS
          Copy these comments for documentation
          =========================================== */}
      <Alert severity="success" sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          🎉 Form Ready!
        </Typography>
        <Typography variant="body2">
          • Check browser console after submission to see form data
          <br />
          • All validations are working with real-time feedback
          <br />
          • Copy any section you need for other forms
          <br />• Use the field names as search keywords in your IDE
        </Typography>
      </Alert>
    </Box>
  );
}

// ===========================================
// 📚 USAGE EXAMPLES & QUICK COPY TEMPLATES
// ===========================================

/*
🔍 SEARCH KEYWORDS FOR QUICK COPY:

NAME FIELDS: fullName, firstName, lastName, displayName
EMAIL FIELDS: email, secondaryEmail
PHONE FIELDS: phone, alternatePhone
PASSWORD FIELDS: password, confirmPassword
DATE FIELDS: birthDate, startDate, endDate, appointmentDate
TIME FIELDS: startTime, endTime, preferredTime
ADDRESS FIELDS: street, city, state, zip, country
SELECT FIELDS: gender, country, language, currency
CHECKBOX ARRAYS: hobbies, interests, permissions
TAGS: tags, keywords, labels
SKILLS: skills, abilities, competencies
TEXT AREAS: bio, notes, description
FILE UPLOADS: profilePicture, resume, documents
TOGGLES: isVerified, notifications, marketing
SLIDERS: range, satisfaction, budget
SOCIAL: linkedin, twitter, github, website
PROFESSIONAL: company, jobTitle, department
EDUCATION: degree, institution, year, gpa

📋 QUICK COPY TEMPLATES:

// Basic Text Field
<TextField
  {...register("fieldName")}
  label="Field Label"
  fullWidth
  margin="normal"
  error={!!errors.fieldName}
  helperText={errors.fieldName?.message}
/>

// Select Dropdown
<Controller
  control={control}
  name="fieldName"
  render={({ field }) => (
    <FormControl fullWidth margin="normal">
      <InputLabel>Label</InputLabel>
      <Select {...field} label="Label">
        <MenuItem value="option1">Option 1</MenuItem>
        <MenuItem value="option2">Option 2</MenuItem>
      </Select>
    </FormControl>
  )}
/>

// Checkbox Array
{options.map((option) => (
  <FormControlLabel
    key={option}
    control={<Checkbox {...register("fieldName")} value={option} />}
    label={option}
  />
))}

// Switch/Toggle
<Controller
  name="fieldName"
  control={control}
  render={({ field }) => (
    <FormControlLabel
      control={<Switch {...field} checked={field.value} />}
      label="Label"
    />
  )}
/>

// Date Field
<TextField
  {...register("fieldName")}
  label="Date Label"
  type="date"
  fullWidth
  margin="normal"
  InputLabelProps={{ shrink: true }}
/>

// Dynamic Array with useFieldArray
const { fields, append, remove } = useFieldArray({ 
  control, 
  name: "arrayFieldName" 
});

{fields.map((field, index) => (
  <Box key={field.id}>
    <TextField {...register(`arrayFieldName.${index}.property`)} />
    <Button onClick={() => remove(index)}>Remove</Button>
  </Box>
))}
<Button onClick={() => append({ property: "" })}>Add Item</Button>
*/
