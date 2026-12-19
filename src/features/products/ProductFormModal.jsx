import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImageUp } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import Stepper from '@/components/ui/Stepper'
import Textarea from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/toast/useToast'
import { productSchema, STEP_FIELDS, STEPS } from './productSchema'
import {
  useAddProductMutation,
  useGetCategoriesQuery,
  useUpdateProductMutation,
} from './productsApi'

const EMPTY_VALUES = {
  title: '',
  category: '',
  brand: '',
  description: '',
  price: '',
  discountPercentage: 0,
  stock: 0,
  image: undefined,
}

// FileReader gives a data: URL that survives after this modal closes
// (an object URL from createObjectURL is revoked on unmount, so it can't be stored).
function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

// Mounted only while open (see ProductsPage), so every open starts with a fresh form.
export default function ProductFormModal({ product, onClose }) {
  const isEdit = Boolean(product)
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [previewUrl, setPreviewUrl] = useState(null)
  const { data: categories = [] } = useGetCategoriesQuery()
  const [addProduct] = useAddProductMutation()
  const [updateProduct] = useUpdateProductMutation()

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          title: product.title,
          category: product.category,
          brand: product.brand,
          description: product.description,
          price: product.price,
          discountPercentage: product.discountPercentage,
          stock: product.stock,
          image: undefined,
        }
      : EMPTY_VALUES,
    mode: 'onTouched', // show errors after a field is left, then live while fixing it
  })

  // The preview URL is created in the change EVENT (not in an effect), because it's caused by
  // a user action. The ref remembers it so it can be revoked when replaced or on unmount.
  const imageField = register('image')
  const previewRef = useRef(null)
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    [],
  )

  function handleImageChange(event) {
    // A file input's value is a FileList; the form stores just the first File.
    const file = event.target.files?.[0]
    imageField.onChange({ target: { name: 'image', value: file } })

    if (previewRef.current) URL.revokeObjectURL(previewRef.current) // free the old preview
    previewRef.current = file ? URL.createObjectURL(file) : null
    setPreviewUrl(previewRef.current)
  }

  async function goNext() {
    // Validate only this step's fields before moving on.
    const isStepValid = await trigger(STEP_FIELDS[step])
    if (isStepValid) setStep((current) => current + 1)
  }

  async function onSubmit(values) {
    const { image, ...fields } = values
    const thumbnail = image ? await readAsDataUrl(image) : (product?.thumbnail ?? null)
    const payload = { ...fields, ...(thumbnail ? { thumbnail, images: [thumbnail] } : {}) }

    try {
      if (isEdit) {
        await updateProduct({ id: product.id, changes: payload, isLocal: product.isLocal }).unwrap()
        toast.success(`“${values.title}” was updated (demo API: not saved on the server)`)
      } else {
        await addProduct(payload).unwrap()
        toast.success(`“${values.title}” was added (demo API: not saved on the server)`)
      }
      onClose()
    } catch (error) {
      toast.error(error.message ?? 'Could not save the product')
    }
  }

  const isLastStep = step === STEPS.length - 1

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title={isEdit ? `Edit ${product.title}` : 'Add product'}
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => (step === 0 ? onClose() : setStep(step - 1))}
            disabled={isSubmitting}
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          {isLastStep ? (
            <Button type="submit" form="product-form" isLoading={isSubmitting}>
              {isEdit ? 'Save changes' : 'Add product'}
            </Button>
          ) : (
            <Button onClick={goNext}>Next</Button>
          )}
        </>
      }
    >
      <Stepper steps={STEPS} currentStep={step} />

      {/* One <form> for all steps: values persist when moving between steps. */}
      <form
        id="product-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 flex flex-col gap-4"
      >
        {step === 0 && (
          <>
            <Input
              label="Title"
              placeholder="Wireless headphones"
              error={errors.title?.message}
              {...register('title')}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Category" error={errors.category?.message} {...register('category')}>
                <option value="">Choose…</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Brand"
                placeholder="Optional"
                error={errors.brand?.message}
                {...register('brand')}
              />
            </div>
            <Textarea
              label="Description"
              error={errors.description?.message}
              {...register('description')}
            />
          </>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Price (USD)"
              type="number"
              step="0.01"
              min="0"
              error={errors.price?.message}
              {...register('price')}
            />
            <Input
              label="Discount %"
              type="number"
              min="0"
              max="90"
              error={errors.discountPercentage?.message}
              {...register('discountPercentage')}
            />
            <Input
              label="Stock"
              type="number"
              min="0"
              error={errors.stock?.message}
              {...register('stock')}
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="grid size-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-border bg-background">
              {previewUrl || product?.thumbnail ? (
                <img
                  src={previewUrl ?? product.thumbnail}
                  alt="Product preview"
                  className="size-full object-contain"
                />
              ) : (
                <ImageUp className="size-8 text-muted" aria-hidden="true" />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="product-image" className="text-sm font-medium">
                Product image
              </label>
              <input
                id="product-image"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-describedby="product-image-help"
                className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700"
                name={imageField.name}
                ref={imageField.ref}
                onBlur={imageField.onBlur}
                onChange={handleImageChange}
              />
              <p id="product-image-help" className="text-xs text-muted">
                PNG, JPG or WebP, up to 1 MB. {isEdit && 'Leave empty to keep the current image.'}
              </p>
              {errors.image && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.image.message}
                </p>
              )}
            </div>
          </div>
        )}
      </form>
    </Modal>
  )
}
