import {
  useState,
  useEffect,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import Navbar from "../components/Navbar";

import api from "../api/axios";

import {
  toast,
} from "react-hot-toast";



export default function AddProduct() {


  const navigate =
    useNavigate();


  const { id } =
    useParams();


  const isEditMode =
    Boolean(id);





  const [name, setName] =
    useState("");


  const [price, setPrice] =
    useState("");


  const [category, setCategory] =
    useState("");


  const [description, setDescription] =
    useState("");


  const [stock, setStock] =
    useState("");


  const [image, setImage] =
    useState(null);

  const [colors, setColors] =
    useState([
      {
        name: "",
        image: "",
        file: null,
        preview: "",
      },
    ]);


  const [preview, setPreview] =
    useState("");


  const [loading, setLoading] =
    useState(false);

  const normalizeColors =
    (productColors) => {
      if (!Array.isArray(productColors)) {
        return [
          {
            name: "",
            image: "",
            file: null,
            preview: "",
          },
        ];
      }

      const normalized =
        productColors.map((color) => {
          if (typeof color === "string") {
            return {
              name: color.trim(),
              image: "",
              file: null,
              preview: "",
            };
          }

          return {
            name: color?.name?.trim() || "",
            image: color?.image || "",
            file: null,
            preview:
              color?.image
                ? color.image.startsWith("http")
                  ? color.image
                  : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${color.image}`
                : "",
          };
        });

      return normalized.length > 0
        ? normalized
        : [
            {
              name: "",
              image: "",
              file: null,
              preview: "",
            },
          ];
    };

  const updateColorName =
    (index, name) => {
      setColors((prev) =>
        prev.map((item, idx) =>
          idx === index
            ? {
                ...item,
                name,
              }
            : item
        )
      );
    };

  const updateColorFile =
    (index, file) => {
      if (!file) return;

      const previewUrl =
        URL.createObjectURL(file);

      setColors((prev) =>
        prev.map((item, idx) =>
          idx === index
            ? {
                ...item,
                file,
                preview: previewUrl,
              }
            : item
        )
      );
    };

  const addColor =
    () => {
      setColors((prev) => [
        ...prev,
        {
          name: "",
          image: "",
          file: null,
          preview: "",
        },
      ]);
    };

  const removeColor =
    (index) => {
      setColors((prev) => {
        const next = prev.filter((_, idx) => idx !== index);
        return next.length > 0
          ? next
          : [
              {
                name: "",
                image: "",
                file: null,
                preview: "",
              },
            ];
      });
    };








  useEffect(() => {

    if (isEditMode) {

      fetchProduct();

    }

  }, [id]);








  const fetchProduct =
    async () => {

      try {

        setLoading(true);



        const { data } =

          await api.get(

            `/products/${id}`

          );



        const product =

          data.product || data;





        setName(
          product.name || ""
        );


        setPrice(
          product.price || ""
        );


        setCategory(
          product.category || ""
        );


        setDescription(
          product.description || ""
        );


        setStock(
          product.stock || ""
        );

        setColors(
          normalizeColors(product.colors)
        );






        if (product.image) {

          const imageUrl =

            product.image.startsWith(
              "http"
            )

              ? product.image

              : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${product.image}`;



          setPreview(
            imageUrl
          );

        }

      }

      catch (error) {

        console.log(error);

        toast.error(
          "Failed to load product"
        );

      }

      finally {

        setLoading(false);

      }

    };








  const handleImage =
    (e) => {

      const file =

        e.target.files[0];



      if (!file) return;




      setImage(
        file
      );



      const imageUrl =

        URL.createObjectURL(
          file
        );



      setPreview(
        imageUrl
      );

    };








  const handleSubmit =
    async (e) => {

      e.preventDefault();



      try {

        setLoading(true);




        const formData =
          new FormData();




        formData.append(
          "name",
          name
        );


        formData.append(
          "price",
          price
        );


        formData.append(
          "category",
          category
        );


        formData.append(
          "description",
          description
        );


        formData.append(
          "stock",
          stock
        );

        const preparedColors = colors
          .filter((color) => color.name.trim() !== "")
          .map((color) => ({
            name: color.name.trim(),
            image: color.image || "",
          }));

        formData.append(
          "colors",
          JSON.stringify(preparedColors)
        );

        colors.forEach((color, index) => {
          if (color.file) {
            formData.append(
              `colorImage_${index}`,
              color.file
            );
          }
        });






        if (image) {

          formData.append(
            "image",
            image
          );

        }







        if (isEditMode) {

          await api.put(

            `/products/${id}`,

            formData

          );



          toast.success(

            "Product updated successfully"

          );

        }

        else {

          await api.post(

            "/products",

            formData

          );



          toast.success(

            "Product added successfully"

          );

        }






        navigate("/");

      }

      catch (error) {

        console.log(error);




        toast.error(

          error?.response?.data?.message ||

          "Operation Failed"

        );

      }

      finally {

        setLoading(false);

      }

    };








  return (

    <div className="min-h-screen bg-base-200">

      <Navbar />



      <div className="max-w-5xl mx-auto p-6">

        <div
          className="
          bg-base-100
          shadow-xl
          rounded-2xl
          p-8
        "
        >



          <h1
            className="
            text-3xl
            font-bold
            mb-6
          "
          >

            {

              isEditMode

                ? "Edit Product"

                : "Add Product"

            }

          </h1>







          <form
            onSubmit={
              handleSubmit
            }
            className="grid gap-5"
          >




            <input
              required
              value={name}
              onChange={(e) =>
                setName(
                  e.target.value
                )
              }
              className="
              input
              input-bordered
            "
              placeholder="Name"
            />






            <input
              required
              type="number"
              value={price}
              onChange={(e) =>
                setPrice(
                  e.target.value
                )
              }
              className="
              input
              input-bordered
            "
              placeholder="Price"
            />







            <input
              required
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
              className="
              input
              input-bordered
            "
              placeholder="Category"
            />








            <input
              required
              type="number"
              value={stock}
              onChange={(e) =>
                setStock(
                  e.target.value
                )
              }
              className="
              input
              input-bordered
            "
              placeholder="Stock"
            />




            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">Colors</p>
                  <p className="text-xs text-slate-500">
                    Add one or more color entries. Each item saves as an object with a name and image.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addColor}
                  className="btn btn-sm btn-outline"
                >
                  Add Color
                </button>
              </div>

              {colors.map((color, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-base-200 bg-base-100 p-4 shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label className="label">
                        <span className="label-text">Color Name</span>
                      </label>
                      <input
                        type="text"
                        value={color.name}
                        onChange={(e) =>
                          updateColorName(
                            index,
                            e.target.value
                          )
                        }
                        className="input input-bordered w-full"
                        placeholder="Red"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="label">
                        <span className="label-text">Color Image</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          updateColorFile(
                            index,
                            e.target.files?.[0]
                          )
                        }
                        className="file-input file-input-bordered w-full"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeColor(index)}
                      className="btn btn-error btn-sm"
                    >
                      Delete
                    </button>
                  </div>

                  {color.preview && (
                    <img
                      src={color.preview}
                      alt={color.name || `Color ${index + 1}`}
                      className="mt-3 h-28 w-full max-w-sm rounded-xl object-cover border"
                    />
                  )}
                </div>
              ))}
            </div>








            <textarea
              required
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              className="
              textarea
              textarea-bordered
            "
              placeholder="Description"
            />








            <input
              type="file"
              accept="image/*"
              onChange={
                handleImage
              }
              className="
              file-input
              file-input-bordered
            "
            />








            {

              preview && (

                <img
                  src={preview}
                  alt="preview"
                  className="
                  w-40
                  h-40
                  rounded-xl
                  object-cover
                "
                />

              )

            }








            <button
              disabled={loading}
              className="
              btn
              btn-success
            "
            >

              {

                loading

                  ? "Please wait..."

                  : isEditMode

                    ? "Update Product"

                    : "Add Product"

              }

            </button>

          </form>

        </div>

      </div>

    </div>

  );

}