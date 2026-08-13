export default function () {
    return (
        <div className='bg-[#1b3d45] p-5 border-1 items-center border-[#315b63] mt-7 mx-5 rounded-lg'>

            <div className='flex items-center gap-2'>
                <div className='h-1 w-1 bg-[#54d69a] rounded-full'>  </div>
                <h4 className='text-xs poppins-regular'> online </h4>
            </div>

            <div className='mt-4'>
                <h1 className='text-3xl'>
                    Keep every order <br /> <span className='text-[#35c1c5]'> moving forward. </span></h1>
            </div>


            <div className='mt-2'>
                <h3 className='tracking-wider text-xs text-[#8d9ca4] poppins-regular'> Stay on top of today’s laundry, from intake to pickup. </h3>
            </div>

            <button className='py-2 px-5 rounded-lg mt-6 bg-[#5bd7f5]'>
                <h3 className='text-sm poppins-medium'> Create New Order </h3>
            </button>
        </div>
    )
}